const express = require('express');
const router = express.Router();
const { createBill, getTodayBills, getMonthlyBills, getLowStock, getExpiringSoon } = require('../controllers/billingController');
const auth = require('../middleware/auth');

router.post('/bill', auth(['admin', 'staff']), createBill);
router.get('/today', auth(['admin', 'staff']), getTodayBills);
router.get('/monthly', auth(['admin', 'staff']), getMonthlyBills);
router.get('/low-stock', auth(['admin', 'staff']), getLowStock);
router.get('/expiring-soon', auth(['admin', 'staff']), getExpiringSoon);

module.exports = router;
