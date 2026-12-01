const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    category: { type: String, required: true, trim: true },
    brand: { type: String, trim: true },
    width: { type: Number, min: 0 },            // in mm
    thickness: { type: Number, min: 0 },        // in mm
    standardRollLength: { type: Number, required: true, min: 1 }, // in metres
    purchasePrice: { type: Number, required: true, min: 0 },      // per metre
    sellingPrice: { type: Number, required: true, min: 0 },       // per metre
    minStock: { type: Number, default: 0, min: 0 }, // minimum total metres
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);