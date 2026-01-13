// Stock controller for alerts
const Product = require('../models/Product');

exports.lowStockAlert = async (req, res) => {
  try {
    const threshold = Number(req.query.threshold) || 5;
    const lowStockProducts = await Product.find({ quantity: { $lte: threshold } });
    res.json(lowStockProducts);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.expiryAlert = async (req, res) => {
  try {
    const days = Number(req.query.days) || 7;
    const now = new Date();
    const soon = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    const expiringProducts = await Product.find({ expiryDate: { $lte: soon } });
    res.json(expiringProducts);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
