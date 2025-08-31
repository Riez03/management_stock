const { body, param, query } = require('express-validator');

const productValidation = [
  body('name').trim().isLength({ min: 2, max: 255 }).withMessage('Product name must be between 2-255 characters'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('stock_quantity').isInt({ min: 0 }).withMessage('Stock quantity must be a non-negative integer'),
  body('min_stock_level').isInt({ min: 0 }).withMessage('Min stock level must be a non-negative integer'),
  body('category_id').isInt({ min: 1 }).withMessage('Valid category is required'),
  body('supplier_id').isInt({ min: 1 }).withMessage('Valid supplier is required')
];

const categoryValidation = [
  body('name').trim().isLength({ min: 2, max: 255 }).withMessage('Category name must be between 2-255 characters')
];

const supplierValidation = [
  body('name').trim().isLength({ min: 2, max: 255 }).withMessage('Supplier name must be between 2-255 characters'),
  body('email').optional().isEmail().withMessage('Please provide a valid email')
];

const stockTransactionValidation = [
  body('product_id').isInt({ min: 1 }).withMessage('Valid product is required'),
  body('type').isIn(['in', 'out']).withMessage('Transaction type must be in or out'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be a positive integer')
];

module.exports = {
  productValidation,
  categoryValidation,
  supplierValidation,
  stockTransactionValidation
};