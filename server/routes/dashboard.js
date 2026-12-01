const express = require('express');
const Product = require('../models/Product');
const Roll = require('../models/Roll');
const Transaction = require('../models/Transaction');

const router = express.Router();
const round = (n) => Math.round(n * 100) / 100;

// GET /api/dashboard -> all admin dashboard numbers
router.get('/', async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments({ isActive: true });

    // only AVAILABLE rolls count as stock
    const perProduct = await Roll.aggregate([
      { $match: { status: 'available' } },
      {
        $group: {
          _id: '$product',
          rollCount: { $sum: 1 },
          totalLength: { $sum: '$remainingLength' },
          value: { $sum: { $multiply: ['$remainingLength', { $ifNull: ['$purchasePrice', 0] }] } },
        },
      },
    ]);

    const map = {};
    let totalRolls = 0;
    let totalLength = 0;
    let totalValue = 0;
    perProduct.forEach((p) => {
      map[p._id.toString()] = p;
      totalRolls += p.rollCount;
      totalLength += p.totalLength;
      totalValue += p.value;
    });

    // low-stock = active products whose total metres are below their minimum
    const products = await Product.find({ isActive: true });
    const lowStock = products
      .map((p) => {
        const s = map[p._id.toString()] || { rollCount: 0, totalLength: 0 };
        return {
          _id: p._id,
          name: p.name,
          sku: p.sku,
          minStock: p.minStock,
          rollCount: s.rollCount,
          totalLength: round(s.totalLength),
        };
      })
      .filter((p) => p.totalLength < p.minStock)
      .sort((a, b) => a.totalLength - b.totalLength);

    const recentMovements = await Transaction.find()
      .populate('product', 'name sku')
      .populate('roll', 'rollCode')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      totalProducts,
      totalRolls,
      totalLength: round(totalLength),
      totalValue: round(totalValue),
      lowStockCount: lowStock.length,
      lowStock,
      recentMovements,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;