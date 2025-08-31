const express = require('express');
const ReportController = require('../controllers/ReportController');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.get('/dashboard-stats', auth, ReportController.getDashboardStats);
router.get('/inventory', auth, ReportController.getInventoryReport);
router.get('/low-stock', auth, ReportController.getLowStockReport);

module.exports = router;


