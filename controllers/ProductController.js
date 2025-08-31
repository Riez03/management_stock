const { validationResult } = require('express-validator');
const { Product, Category, Supplier } = require('../models/associations');
const { Op } = require('sequelize');

class ProductController {
  async index(req, res) {
    try {
      const { page = 1, limit = 10, search, category_id, supplier_id } = req.query;
      const offset = (page - 1) * limit;

      const whereClause = {};
      if (search) {
        whereClause.name = { [Op.like]: `%${search}%` };
      }
      if (category_id) {
        whereClause.category_id = category_id;
      }
      if (supplier_id) {
        whereClause.supplier_id = supplier_id;
      }

      const { count, rows } = await Product.findAndCountAll({
        where: whereClause,
        include: [
          { model: Category, as: 'category' },
          { model: Supplier, as: 'supplier' }
        ],
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['created_at', 'DESC']]
      });

      res.json({
        success: true,
        data: {
          products: rows,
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

  async store(req, res) {
    try {
      console.log('Received data:', req.body); // Debug log

      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        console.log('Validation errors:', errors.array());
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const {
        name,
        description,
        category_id,
        supplier_id,
        price,
        stock_quantity,
        min_stock_level
      } = req.body;

      // Validate required fields
      if (!name || !category_id || !supplier_id) {
        return res.status(400).json({
          success: false,
          message: 'Name, category, and supplier are required'
        });
      }

      // Check if category exists
      const category = await Category.findByPk(category_id);
      if (!category) {
        console.log('Category not found:', category_id);
        return res.status(400).json({
          success: false,
          message: 'Category not found'
        });
      }

      // Check if supplier exists
      const supplier = await Supplier.findByPk(supplier_id);
      if (!supplier) {
        console.log('Supplier not found:', supplier_id);
        return res.status(400).json({
          success: false,
          message: 'Supplier not found'
        });
      }

      // Prepare data for creation
      const productData = {
        name: name.trim(),
        description: description || '',
        category_id: parseInt(category_id),
        supplier_id: parseInt(supplier_id),
        price: parseFloat(price) || 0,
        stock_quantity: parseInt(stock_quantity) || 0,
        min_stock_level: parseInt(min_stock_level) || 10
      };

      console.log('Creating product with data:', productData); // Debug log

      // Create product
      const product = await Product.create(productData);

      console.log('Product created successfully:', product.id); // Debug log

      res.status(201).json({
        success: true,
        message: 'Product created successfully',
        data: product
      });

    } catch (error) {
      console.error('Detailed error creating product:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      
      res.status(500).json({
        success: false,
        message: 'Server error',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  async show(req, res) {
    try {
      const { id } = req.params;
      const product = await Product.findByPk(id, {
        include: [
          { model: Category, as: 'category' },
          { model: Supplier, as: 'supplier' }
        ]
      });

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      res.json({
        success: true,
        data: { product }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  async update(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { id } = req.params;
      const product = await Product.findByPk(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      await product.update(req.body);
      const updatedProduct = await Product.findByPk(id, {
        include: [
          { model: Category, as: 'category' },
          { model: Supplier, as: 'supplier' }
        ]
      });

      res.json({
        success: true,
        message: 'Product updated successfully',
        data: { product: updatedProduct }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  async destroy(req, res) {
    try {
      const { id } = req.params;
      const product = await Product.findByPk(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      await product.destroy();

      res.json({
        success: true,
        message: 'Product deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  async getLowStock(req, res) {
    try {
      const products = await Product.findAll({
        where: {
          stock_quantity: {
            [Op.lt]: sequelize.col('min_stock_level')
          }
        },
        include: [
          { model: Category, as: 'category' },
          { model: Supplier, as: 'supplier' }
        ],
        order: [['stock_quantity', 'ASC']]
      });

      res.json({
        success: true,
        data: { products }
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

module.exports = new ProductController();



