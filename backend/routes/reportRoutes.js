const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const auth = require('../middleware/auth');

// Old endpoints (for dashboard)
router.get('/daily-sales', auth(['admin', 'staff']), reportController.dailySales);
router.get('/monthly-sales', auth(['admin', 'staff']), reportController.monthlySales);
router.get('/most-sold', auth(['admin', 'staff']), reportController.mostSoldProducts);

// New endpoints for detailed reporting
router.get('/monthly-income', auth(['admin', 'staff']), reportController.getIncomeByMonth);
router.get('/monthly-expense', auth(['admin', 'staff']), reportController.getExpenseByMonth);
router.get('/monthly-summary', auth(['admin', 'staff']), reportController.getSummaryByMonth);
router.get('/download-excel', auth(['admin', 'staff']), reportController.downloadExcel);
router.post('/expense', auth(['admin']), reportController.addExpense);

module.exports = router;
