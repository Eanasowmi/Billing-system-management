const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const auth = require('../middleware/auth');

router.get('/', auth(), productController.getProducts);
router.post('/', auth(['admin']), productController.addProduct);
router.put('/:id', auth(['admin']), productController.editProduct);
router.delete('/:id', auth(['admin']), productController.deleteProduct);

module.exports = router;
