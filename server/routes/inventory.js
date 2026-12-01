const express = require('express');
const Product = require('../models/Product');
const Vendor = require('../models/Vendor');
const Roll = require('../models/Roll');
const Transaction = require('../models/Transaction');

const router = express.Router();

// helper: round to 2 decimals (avoids 64.99999 problems)
const round = (n) => Math.round(n * 100) / 100;

// helper: make next unique roll code like R-0001
async function nextRollCode() {
  const count = await Roll.countDocuments();
  return 'R-' + String(count + 1).padStart(4, '0');
}

// GET /api/inventory -> every product with roll count + total metres
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    const filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
      ];
    }
    const products = await Product.find(filter).sort({ name: 1 });

    // only AVAILABLE rolls count as stock (damaged/finished are excluded)
    const totals = await Roll.aggregate([
      { $match: { status: 'available' } },
      {
        $group: {
          _id: '$product',
          rollCount: { $sum: 1 },
          totalLength: { $sum: '$remainingLength' },
        },
      },
    ]);
    const map = {};
    totals.forEach((t) => (map[t._id.toString()] = t));

    const result = products.map((p) => {
      const t = map[p._id.toString()] || { rollCount: 0, totalLength: 0 };
      return {
        ...p.toObject(),
        rollCount: t.rollCount,
        totalLength: round(t.totalLength),
        isLowStock: t.totalLength < p.minStock,
      };
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/inventory/products/:id/rolls -> available rolls of one product
router.get('/products/:id/rolls', async (req, res) => {
  try {
    const rolls = await Roll.find({ product: req.params.id, status: 'available' })
      .populate('vendor', 'name')
      .sort({ rollCode: 1 });
    res.json(rolls);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/inventory/stock-in -> receive new rolls
router.post('/stock-in', async (req, res) => {
  try {
    const { productId, vendorId, rolls, lengthPerRoll, purchasePrice, invoiceNumber, purchaseDate } = req.body;

    const rollCount = Number(rolls);
    const length = Number(lengthPerRoll);

    if (!productId) return res.status(400).json({ message: 'Select a product' });
    if (!Number.isInteger(rollCount) || rollCount < 1 || rollCount > 500)
      return res.status(400).json({ message: 'Number of rolls must be a whole number from 1 to 500' });
    if (!(length > 0)) return res.status(400).json({ message: 'Length per roll must be greater than 0' });

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (!product.isActive) return res.status(400).json({ message: 'Product is deactivated' });

    if (vendorId) {
      const vendor = await Vendor.findById(vendorId);
      if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    }

    const created = [];
    for (let i = 0; i < rollCount; i++) {
      const roll = await Roll.create({
        rollCode: await nextRollCode(),
        product: product._id,
        vendor: vendorId || undefined,
        originalLength: round(length),
        remainingLength: round(length),
        purchasePrice: purchasePrice !== undefined && purchasePrice !== '' ? Number(purchasePrice) : product.purchasePrice,
        invoiceNumber,
        purchaseDate: purchaseDate || Date.now(),
      });
      await Transaction.create({
        type: 'received',
        product: product._id,
        roll: roll._id,
        vendor: vendorId || undefined,
        length: round(length),
        lengthBefore: 0,
        lengthAfter: round(length),
        note: invoiceNumber ? 'Invoice ' + invoiceNumber : 'Stock received',
      });
      created.push(roll);
    }
    res.status(201).json({ message: rollCount + ' roll(s) added', rolls: created });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// POST /api/inventory/cut -> cut tape from one roll
router.post('/cut', async (req, res) => {
  try {
    const { rollId, length, note } = req.body;
    const cutLength = round(Number(length));

    if (!rollId) return res.status(400).json({ message: 'Select a roll' });
    if (!(cutLength > 0)) return res.status(400).json({ message: 'Cutting length must be greater than 0' });

    const roll = await Roll.findById(rollId);
    if (!roll) return res.status(404).json({ message: 'Roll not found' });
    if (roll.status !== 'available')
      return res.status(400).json({ message: 'This roll is ' + roll.status + ' and cannot be cut' });

    // THE KEY RULE: never cut more than what is left
    if (cutLength > roll.remainingLength)
      return res.status(400).json({
        message: 'Cannot cut ' + cutLength + ' m. Only ' + roll.remainingLength + ' m left on ' + roll.rollCode,
      });

    // atomic update: only succeeds if enough length is still there
    const updated = await Roll.findOneAndUpdate(
      { _id: rollId, status: 'available', remainingLength: { $gte: cutLength } },
      { $inc: { remainingLength: -cutLength } },
      { new: true }
    );
    if (!updated)
      return res.status(409).json({ message: 'Roll changed, please refresh and try again' });

    updated.remainingLength = round(updated.remainingLength);
    if (updated.remainingLength <= 0) {
      updated.remainingLength = 0;
      updated.status = 'finished';
    }
    await updated.save();

    await Transaction.create({
      type: 'cut',
      product: updated.product,
      roll: updated._id,
      length: cutLength,
      lengthBefore: round(updated.remainingLength + cutLength),
      lengthAfter: updated.remainingLength,
      note: note || 'Tape cut',
    });

    res.json({
      message: 'Cut ' + cutLength + ' m from ' + updated.rollCode,
      remainingLength: updated.remainingLength,
      roll: updated,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// POST /api/inventory/damage -> mark a roll damaged (removed from stock)
router.post('/damage', async (req, res) => {
  try {
    const { rollId, note } = req.body;
    const roll = await Roll.findById(rollId);
    if (!roll) return res.status(404).json({ message: 'Roll not found' });
    if (roll.status !== 'available')
      return res.status(400).json({ message: 'Roll is already ' + roll.status });

    const before = roll.remainingLength;
    roll.status = 'damaged';
    await roll.save();

    await Transaction.create({
      type: 'damaged',
      product: roll.product,
      roll: roll._id,
      length: before,
      lengthBefore: before,
      lengthAfter: 0,
      note: note || 'Marked damaged',
    });
    res.json({ message: roll.rollCode + ' marked damaged', roll });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// POST /api/inventory/adjust -> correct a roll's length after a manual check
router.post('/adjust', async (req, res) => {
  try {
    const { rollId, newLength, note } = req.body;
    const value = round(Number(newLength));
    if (isNaN(value) || value < 0)
      return res.status(400).json({ message: 'New length must be 0 or more' });

    const roll = await Roll.findById(rollId);
    if (!roll) return res.status(404).json({ message: 'Roll not found' });
    if (roll.status !== 'available')
      return res.status(400).json({ message: 'Roll is ' + roll.status });
    if (value > roll.originalLength)
      return res.status(400).json({ message: 'Cannot exceed original length of ' + roll.originalLength + ' m' });

    const before = roll.remainingLength;
    roll.remainingLength = value;
    if (value === 0) roll.status = 'finished';
    await roll.save();

    await Transaction.create({
      type: 'adjustment',
      product: roll.product,
      roll: roll._id,
      length: round(Math.abs(value - before)),
      lengthBefore: before,
      lengthAfter: value,
      note: note || 'Manual adjustment',
    });
    res.json({ message: 'Roll adjusted', roll });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/inventory/history -> transaction log (?type=cut&product=ID&limit=50)
router.get('/history', async (req, res) => {
  try {
    const { type, product } = req.query;
    const limit = Math.min(Number(req.query.limit) || 100, 500);
    const filter = {};
    if (type) filter.type = type;
    if (product) filter.product = product;

    const history = await Transaction.find(filter)
      .populate('product', 'name sku')
      .populate('roll', 'rollCode')
      .populate('vendor', 'name')
      .sort({ createdAt: -1 })
      .limit(limit);
    res.json(history);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;