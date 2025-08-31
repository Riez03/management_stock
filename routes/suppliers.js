const express = require('express');
const { body } = require('express-validator');
const SupplierController = require('../controllers/SupplierController');
const { auth } = require('../middleware/auth');

const router = express.Router();

const supplierValidation = [
  body('name').trim().isLength({ min: 2, max: 255 }).withMessage('Name must be between 2-255 characters'),
  body('email').optional().isEmail().withMessage('Please provide a valid email')
];

router.get('/', auth, SupplierController.index);
router.post('/', auth, supplierValidation, SupplierController.store);
router.get('/:id', auth, SupplierController.show);
router.put('/:id', auth, supplierValidation, SupplierController.update);
router.delete('/:id', auth, SupplierController.destroy);

module.exports = router;
