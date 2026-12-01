const mongoose = require('mongoose');

const rollSchema = new mongoose.Schema(
  {
    rollCode: { type: String, required: true, unique: true }, // e.g. R-0001
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
    originalLength: { type: Number, required: true, min: 0 },  // metres
    remainingLength: { type: Number, required: true, min: 0 }, // metres
    purchasePrice: { type: Number, min: 0 },                   // per metre at purchase
    invoiceNumber: { type: String, trim: true },
    purchaseDate: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ['available', 'finished', 'damaged'],
      default: 'available',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Roll', rollSchema);