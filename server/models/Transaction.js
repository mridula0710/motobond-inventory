const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['received', 'cut', 'adjustment', 'damaged'],
      required: true,
    },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    roll: { type: mongoose.Schema.Types.ObjectId, ref: 'Roll', required: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
    length: { type: Number, required: true },        // metres moved
    lengthBefore: { type: Number },                  // roll length before
    lengthAfter: { type: Number },                   // roll length after
    note: { type: String, trim: true },
  },
  { timestamps: true } // createdAt = date and time of the transaction
);

module.exports = mongoose.model('Transaction', transactionSchema);