const express = require('express');
const router = express.Router();
const stockController = require('../controllers/stockController');
const auth = require('../middleware/auth');

router.get('/low-stock', auth(['admin', 'staff']), stockController.lowStockAlert);
router.get('/expiry', auth(['admin', 'staff']), stockController.expiryAlert);

module.exports = router;
