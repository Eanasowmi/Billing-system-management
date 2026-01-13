// Product controller for CRUD operations
const Product = require('../models/Product');

exports.addProduct = async (req, res) => {
  try {
    const { name, category, purchasePrice, sellingPrice, quantity, reorderLevel, expiryDate } = req.body;

    // Validation Logic
    if (!name || !category || purchasePrice === undefined || sellingPrice === undefined || quantity === undefined || !expiryDate) {
      return res.status(400).json({ message: 'Required fields missing' });
    }
    if (name.trim().length < 2) {
      return res.status(400).json({ message: 'Product name must be at least 2 characters long' });
    }
    if (Number(purchasePrice) < 0 || Number(sellingPrice) < 0) {
      return res.status(400).json({ message: 'Prices must be non-negative' });
    }
    if (Number(quantity) < 0 || !Number.isInteger(Number(quantity))) {
      return res.status(400).json({ message: 'Quantity must be a non-negative whole number' });
    }
    if (new Date(expiryDate) < new Date().setHours(0, 0, 0, 0)) {
      return res.status(400).json({ message: 'Expiry date cannot be in the past' });
    }

    const product = new Product({ name, category, purchasePrice, sellingPrice, quantity, reorderLevel, expiryDate });
    await product.save();
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.editProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, purchasePrice, sellingPrice, quantity, reorderLevel, expiryDate } = req.body;

    // Validation Logic
    if (name && name.trim().length < 2) {
      return res.status(400).json({ message: 'Product name must be at least 2 characters long' });
    }
    if (purchasePrice !== undefined && Number(purchasePrice) < 0) {
      return res.status(400).json({ message: 'Purchase price must be non-negative' });
    }
    if (sellingPrice !== undefined && Number(sellingPrice) < 0) {
      return res.status(400).json({ message: 'Selling price must be non-negative' });
    }
    if (quantity !== undefined && (Number(quantity) < 0 || !Number.isInteger(Number(quantity)))) {
      return res.status(400).json({ message: 'Quantity must be a non-negative whole number' });
    }
    if (expiryDate && new Date(expiryDate) < new Date().setHours(0, 0, 0, 0)) {
      return res.status(400).json({ message: 'Expiry date cannot be in the past' });
    }

    const product = await Product.findByIdAndUpdate(id, req.body, { new: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByIdAndDelete(id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
