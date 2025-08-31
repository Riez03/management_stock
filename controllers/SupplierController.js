const { validationResult } = require('express-validator');
const { Supplier, Product } = require('../models/associations');

class SupplierController {
  async index(req, res) {
    try {
      const suppliers = await Supplier.findAll({
        order: [['name', 'ASC']]
      });

      // Hitung product count untuk setiap supplier
      const suppliersWithCount = await Promise.all(
        suppliers.map(async (supplier) => {
          const productCount = await Product.count({
            where: { supplier_id: supplier.id }
          });
          
          return {
            ...supplier.toJSON(),
            product_count: productCount
          };
        })
      );

      res.json({
        success: true,
        data: { suppliers: suppliersWithCount }
      });
    } catch (error) {
      console.error('Error fetching suppliers:', error);
      res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  async store(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const supplier = await Supplier.create(req.body);

      res.status(201).json({
        success: true,
        message: 'Supplier created successfully',
        data: { supplier }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  async show(req, res) {
    try {
      const { id } = req.params;
      const supplier = await Supplier.findByPk(id);

      if (!supplier) {
        return res.status(404).json({
          success: false,
          message: 'Supplier not found'
        });
      }

      res.json({
        success: true,
        data: { supplier }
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
      const supplier = await Supplier.findByPk(id);

      if (!supplier) {
        return res.status(404).json({
          success: false,
          message: 'Supplier not found'
        });
      }

      await supplier.update(req.body);

      res.json({
        success: true,
        message: 'Supplier updated successfully',
        data: { supplier }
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
      const supplier = await Supplier.findByPk(id);

      if (!supplier) {
        return res.status(404).json({
          success: false,
          message: 'Supplier not found'
        });
      }

      await supplier.destroy();

      res.json({
        success: true,
        message: 'Supplier deleted successfully'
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

module.exports = new SupplierController();
