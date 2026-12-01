const express = require('express');
const Vendor = require('../models/Vendor');
const Roll = require('../models/Roll');

const router = express.Router();

// GET /api/vendors -> list all vendors
router.get('/', async (req, res) => {
  try {
    const vendors = await Vendor.find().sort({ name: 1 });
    res.json(vendors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/vendors -> add a vendor
router.post('/', async (req, res) => {
  try {
    const vendor = await Vendor.create(req.body);
    res.status(201).json(vendor);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/vendors/:id -> edit a vendor
router.put('/:id', async (req, res) => {
  try {
    const vendor = await Vendor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    res.json(vendor);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/vendors/:id/purchases -> rolls bought from this vendor
router.get('/:id/purchases', async (req, res) => {
  try {
    const rolls = await Roll.find({ vendor: req.params.id })
      .populate('product', 'name sku')
      .sort({ purchaseDate: -1 });
    res.json(rolls);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;