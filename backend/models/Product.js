// Product model for inventory
const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  purchasePrice: { type: Number, required: true, min: 0 },
  sellingPrice: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 0 },
  reorderLevel: { type: Number, default: 10, min: 0 },
  expiryDate: { type: Date, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Product', ProductSchema);
