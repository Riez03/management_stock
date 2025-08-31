const express = require('express');
const { body } = require('express-validator');
const CategoryController = require('../controllers/CategoryController');
const { auth } = require('../middleware/auth');

const router = express.Router();

const categoryValidation = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2-100 characters')
];

router.get('/', auth, CategoryController.index);
router.post('/', auth, categoryValidation, CategoryController.store);
router.get('/:id', auth, CategoryController.show);
router.put('/:id', auth, categoryValidation, CategoryController.update);
router.delete('/:id', auth, CategoryController.destroy);

module.exports = router;
