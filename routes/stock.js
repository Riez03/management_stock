const express = require('express');
const StockController = require('../controllers/StockController');
const { auth } = require('../middleware/auth');
const { stockTransactionValidation } = require('../middleware/validation');

const router = express.Router();

// All routes require authentication
router.use(auth);

router.post('/in', stockTransactionValidation, StockController.stockIn);
router.post('/out', stockTransactionValidation, StockController.stockOut);
router.get('/transactions', StockController.getTransactions);
router.get('/history/:product_id', StockController.getProductHistory);

module.exports = router;