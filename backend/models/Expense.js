const mongoose = require('mongoose');

const ExpenseSchema = new mongoose.Schema({
    date: { type: Date, default: Date.now },
    category: { type: String, required: true },
    description: { type: String, required: true },
    amount: { type: Number, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Expense', ExpenseSchema);
