const Bill = require('../models/Bill');
const Product = require('../models/Product');
const Expense = require('../models/Expense');
const ExcelJS = require('exceljs');

// Helper to get date range for a month string "YYYY-MM"
const getMonthRange = (monthStr) => {
  const [year, month] = monthStr.split('-').map(Number);
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 1);
  return { start, end };
};

exports.getIncomeByMonth = async (req, res) => {
  try {
    const { month } = req.query;
    if (!month) return res.status(400).json({ message: 'Month is required' });
    const { start, end } = getMonthRange(month);

    const bills = await Bill.find({ createdAt: { $gte: start, $lt: end } }).populate('products.product');
    const totalIncome = bills.reduce((sum, b) => sum + b.finalAmount, 0);

    res.json({ totalIncome, bills });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getExpenseByMonth = async (req, res) => {
  try {
    const { month } = req.query;
    if (!month) return res.status(400).json({ message: 'Month is required' });
    const { start, end } = getMonthRange(month);

    const expenses = await Expense.find({ date: { $gte: start, $lt: end } });
    const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);

    res.json({ totalExpense, expenses });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getSummaryByMonth = async (req, res) => {
  try {
    const { month } = req.query;
    if (!month) return res.status(400).json({ message: 'Month is required' });
    const { start, end } = getMonthRange(month);

    const bills = await Bill.find({ createdAt: { $gte: start, $lt: end } });
    const expenses = await Expense.find({ date: { $gte: start, $lt: end } });

    const totalIncome = bills.reduce((sum, b) => sum + b.finalAmount, 0);
    const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = totalIncome - totalExpense;

    res.json({ totalIncome, totalExpense, netProfit });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.downloadExcel = async (req, res) => {
  try {
    const { month } = req.query;
    if (!month) return res.status(400).json({ message: 'Month is required' });
    const { start, end } = getMonthRange(month);

    const bills = await Bill.find({ createdAt: { $gte: start, $lt: end } });
    const expenses = await Expense.find({ date: { $gte: start, $lt: end } });

    const workbook = new ExcelJS.Workbook();

    // Sheet 1: Income
    const incomeSheet = workbook.addWorksheet('Income');
    incomeSheet.columns = [
      { header: 'Date', key: 'date', width: 20 },
      { header: 'Bill No', key: 'billNo', width: 25 },
      { header: 'Payment Mode', key: 'paymentMode', width: 15 },
      { header: 'Amount', key: 'amount', width: 15 }
    ];
    bills.forEach(b => {
      incomeSheet.addRow({
        date: b.createdAt.toLocaleDateString(),
        billNo: b._id.toString(),
        paymentMode: b.paymentMode,
        amount: b.finalAmount
      });
    });

    // Sheet 2: Expense
    const expenseSheet = workbook.addWorksheet('Expense');
    expenseSheet.columns = [
      { header: 'Date', key: 'date', width: 20 },
      { header: 'Category', key: 'category', width: 20 },
      { header: 'Description', key: 'description', width: 30 },
      { header: 'Amount', key: 'amount', width: 15 }
    ];
    expenses.forEach(e => {
      expenseSheet.addRow({
        date: e.date.toLocaleDateString(),
        category: e.category,
        description: e.description,
        amount: e.amount
      });
    });

    // Sheet 3: Summary
    const summarySheet = workbook.addWorksheet('Summary');
    const totalIncome = bills.reduce((sum, b) => sum + b.finalAmount, 0);
    const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);

    summarySheet.addRow(['Total Income', totalIncome]);
    summarySheet.addRow(['Total Expense', totalExpense]);
    summarySheet.addRow(['Net Profit/Loss', totalIncome - totalExpense]);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=Report_${month}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.addExpense = async (req, res) => {
  try {
    const { category, description, amount, date } = req.body;
    if (!category || !description || !amount) {
      return res.status(400).json({ message: 'Category, description and amount are required' });
    }
    const expense = new Expense({
      category,
      description,
      amount,
      date: date || new Date(),
      createdBy: req.user.id
    });
    await expense.save();
    res.status(201).json(expense);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Keeping old ones for backward compatibility or dashboard if needed
exports.dailySales = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const bills = await Bill.find({ createdAt: { $gte: today, $lt: tomorrow } });
    const totalSales = bills.reduce((sum, bill) => sum + bill.finalAmount, 0);
    res.json({ totalSales, bills });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.monthlySales = async (req, res) => {
  try {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const bills = await Bill.find({ createdAt: { $gte: firstDay, $lt: nextMonth } });
    const totalSales = bills.reduce((sum, bill) => sum + bill.finalAmount, 0);
    res.json({ totalSales, bills });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.mostSoldProducts = async (req, res) => {
  try {
    const bills = await Bill.find();
    const productCount = {};
    bills.forEach(bill => {
      bill.products.forEach(item => {
        productCount[item.product] = (productCount[item.product] || 0) + item.quantity;
      });
    });
    const sorted = Object.entries(productCount).sort((a, b) => b[1] - a[1]);
    const mostSold = await Promise.all(sorted.slice(0, 5).map(async ([id, qty]) => {
      const product = await Product.findById(id);
      return { product, quantity: qty };
    }));
    res.json(mostSold);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
