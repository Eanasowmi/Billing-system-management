const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const auth = require('../middleware/auth');

// Old endpoints (for dashboard)
router.get('/daily-sales', auth(['admin']), reportController.dailySales);
router.get('/monthly-sales', auth(['admin']), reportController.monthlySales);
router.get('/most-sold', auth(['admin']), reportController.mostSoldProducts);

// New endpoints for detailed reporting
router.get('/monthly-income', auth(['admin']), reportController.getIncomeByMonth);
router.get('/monthly-expense', auth(['admin']), reportController.getExpenseByMonth);
router.get('/monthly-summary', auth(['admin']), reportController.getSummaryByMonth);
router.get('/download-excel', auth(['admin']), reportController.downloadExcel);
router.post('/expense', auth(['admin']), reportController.addExpense);

module.exports = router;
