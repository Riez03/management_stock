const express = require('express');
const { body } = require('express-validator');
const ProductController = require('../controllers/ProductController');
const { auth } = require('../middleware/auth');

const router = express.Router();

const productValidation = [
  body('name').trim().isLength({ min: 2, max: 255 }).withMessage('Name must be between 2-255 characters'),
  body('description').optional().trim().isLength({ max: 1000 }).withMessage('Description too long'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('stock_quantity').isInt({ min: 0 }).withMessage('Stock quantity must be a non-negative integer'),
  body('min_stock_level').isInt({ min: 0 }).withMessage('Minimum stock level must be a non-negative integer'),
  body('category_id').isInt({ min: 1 }).withMessage('Valid category is required'),
  body('supplier_id').isInt({ min: 1 }).withMessage('Valid supplier is required')
];

router.get('/', auth, ProductController.index);
router.post('/', auth, productValidation, ProductController.store);
router.get('/low-stock', auth, ProductController.getLowStock);
router.get('/:id', auth, ProductController.show);
router.put('/:id', auth, productValidation, ProductController.update);
router.delete('/:id', auth, ProductController.destroy);

module.exports = router;


