const express = require('express');
const { body } = require('express-validator');
const AuthController = require('../controllers/AuthController');
const { auth } = require('../middleware/auth');

const router = express.Router();

const loginValidation = [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
];

const registerValidation = [
  body('name').trim().isLength({ min: 2, max: 255 }).withMessage('Name must be between 2-255 characters'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

router.post('/login', loginValidation, AuthController.login);
router.post('/register', registerValidation, AuthController.register);
router.get('/user', auth, AuthController.getUser);

module.exports = router;



