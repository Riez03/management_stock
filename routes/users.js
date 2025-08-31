const express = require('express');
const { body } = require('express-validator');
const UserController = require('../controllers/UserController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const userValidation = [
  body('name').trim().isLength({ min: 2, max: 255 }).withMessage('Name must be between 2-255 characters'),
  body('email').isEmail().withMessage('Please provide a valid email')
];

const createUserValidation = [
  ...userValidation,
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

// Routes
router.get('/', auth, UserController.getUsers);
router.post('/', auth, createUserValidation, UserController.createUser);
router.get('/:id', auth, UserController.getUserById);
router.put('/:id', auth, userValidation, UserController.updateUser);
router.delete('/:id', auth, UserController.deleteUser);

module.exports = router;
