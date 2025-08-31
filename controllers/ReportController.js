const { Product, Category, Supplier } = require('../models/associations');
const { Op } = require('sequelize');
const sequelize = require('../config/database');

class ReportController {
  async getDashboardStats(req, res) {
    try {
      console.log('Getting dashboard stats...');
      
      // Count total products
      const totalProducts = await Product.count();
      console.log('Total products:', totalProducts);
      
      // Count total categories
      const totalCategories = await Category.count();
      console.log('Total categories:', totalCategories);
      
      // Count total suppliers
      const totalSuppliers = await Supplier.count();
      console.log('Total suppliers:', totalSuppliers);
      
      // Count low stock items
      const lowStockItems = await Product.count({
        where: sequelize.where(
          sequelize.col('stock_quantity'),
          Op.lt,
          sequelize.col('min_stock_level')
        )
      });
      console.log('Low stock items:', lowStockItems);

      const stats = {
        totalProducts,
        totalCategories,
        totalSuppliers,
        lowStockItems
      };

      console.log('Dashboard stats result:', stats);

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error getting dashboard stats:', error);
      res.status(500).json({
        success: false,
        message: 'Server error',
        error: error.message
      });
    }
  }

  async getInventoryReport(req, res) {
    try {
      const products = await Product.findAll({
        include: [
          { model: Category, as: 'category' },
          { model: Supplier, as: 'supplier' }
        ],
        order: [['name', 'ASC']]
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

  async getLowStockReport(req, res) {
    try {
      const products = await Product.findAll({
        where: {
          stock_quantity: {
            [Op.lte]: sequelize.col('min_stock_level')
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

module.exports = new ReportController();




