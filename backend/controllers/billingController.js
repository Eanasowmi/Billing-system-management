// Billing controller for cart and bill generation
const Product = require('../models/Product');
const Bill = require('../models/Bill');

exports.createBill = async (req, res) => {
  try {
    const { cart, paymentMode, discount: customDiscount } = req.body;
    if (!cart || !Array.isArray(cart) || cart.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }
    let total = 0;
    const products = [];
    for (const item of cart) {
      const product = await Product.findById(item.productId);
      if (!product || product.quantity < item.quantity) {
        return res.status(400).json({ message: `Product unavailable or insufficient stock: ${item.productId}` });
      }
      total += product.sellingPrice * item.quantity;
      products.push({ product: product._id, quantity: item.quantity, price: product.sellingPrice });
    }

    const tax = +(total * 0.05).toFixed(2);
    // Use custom discount if provided (percentage), else fallback to 10%
    const discountVal = customDiscount ? +(total * (customDiscount / 100)).toFixed(2) : +(total * 0.1).toFixed(2);
    const finalAmount = +(total + tax - discountVal).toFixed(2);

    const bill = new Bill({
      products,
      total,
      tax,
      discount: discountVal,
      finalAmount,
      paymentMode: paymentMode || 'Cash',
      createdBy: req.user.id,
    });

    await bill.save();
    // Reduce stock
    for (const item of cart) {
      await Product.findByIdAndUpdate(item.productId, { $inc: { quantity: -item.quantity } });
    }
    res.status(201).json(bill);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getTodayBills = async (req, res) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const bills = await Bill.find({ createdAt: { $gte: start } }).populate('products.product');
    res.json(bills);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getMonthlyBills = async (req, res) => {
  try {
    const start = new Date();
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    const bills = await Bill.find({ createdAt: { $gte: start } }).populate('products.product');
    res.json(bills);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getLowStock = async (req, res) => {
  try {
    const products = await Product.find({
      $expr: { $lte: ["$quantity", "$reorderLevel"] }
    });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getExpiringSoon = async (req, res) => {
  try {
    const thirtyDaysLater = new Date();
    thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);
    const products = await Product.find({ expiryDate: { $lte: thirtyDaysLater, $gte: new Date() } });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
