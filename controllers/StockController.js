const { validationResult } = require('express-validator');
const { StockTransaction, Product, User } = require('../models/associations');
const sequelize = require('../config/database');

class StockController {
  async stockIn(req, res) {
    const transaction = await sequelize.transaction();
    
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { product_id, quantity, reference_number, notes } = req.body;
      
      // Find product
      const product = await Product.findByPk(product_id);
      if (!product) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      // Create stock transaction
      const stockTransaction = await StockTransaction.create({
        product_id,
        user_id: req.user.id,
        type: 'in',
        quantity,
        reference_number,
        notes
      }, { transaction });

      // Update product stock
      await product.update({
        stock_quantity: product.stock_quantity + parseInt(quantity)
      }, { transaction });

      await transaction.commit();

      res.status(201).json({
        success: true,
        message: 'Stock in recorded successfully',
        data: { stockTransaction }
      });
    } catch (error) {
      await transaction.rollback();
      res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  async stockOut(req, res) {
    const transaction = await sequelize.transaction();
    
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { product_id, quantity, reference_number, notes } = req.body;
      
      // Find product
      const product = await Product.findByPk(product_id);
      if (!product) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      // Check if enough stock
      if (product.stock_quantity < parseInt(quantity)) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Insufficient stock'
        });
      }

      // Create stock transaction
      const stockTransaction = await StockTransaction.create({
        product_id,
        user_id: req.user.id,
        type: 'out',
        quantity,
        reference_number,
        notes
      }, { transaction });

      // Update product stock
      await product.update({
        stock_quantity: product.stock_quantity - parseInt(quantity)
      }, { transaction });

      await transaction.commit();

      res.status(201).json({
        success: true,
        message: 'Stock out recorded successfully',
        data: { stockTransaction }
      });
    } catch (error) {
      await transaction.rollback();
      res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  async getTransactions(req, res) {
    try {
      const { page = 1, limit = 10, type, product_id } = req.query;
      const offset = (page - 1) * limit;

      const whereClause = {};
      if (type) whereClause.type = type;
      if (product_id) whereClause.product_id = product_id;

      const { count, rows } = await StockTransaction.findAndCountAll({
        where: whereClause,
        include: [
          { model: Product, as: 'product' },
          { model: User, as: 'user', attributes: ['id', 'name'] }
        ],
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['created_at', 'DESC']]
      });

      res.json({
        success: true,
        data: {
          transactions: rows,
          pagination: {
            total: count,
            page: parseInt(page),
            limit: parseInt(limit),
            totalPages: Math.ceil(count / limit)
          }
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  async getProductHistory(req, res) {
    try {
      const { product_id } = req.params;
      
      const transactions = await StockTransaction.findAll({
        where: { product_id },
        include: [
          { model: User, as: 'user', attributes: ['id', 'name'] }
        ],
        order: [['created_at', 'DESC']]
      });

      res.json({
        success: true,
        data: { transactions }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }
}

module.exports = new StockController();