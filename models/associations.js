const User = require('./User');
const Category = require('./Category');
const Supplier = require('./Supplier');
const Product = require('./Product');

// Define associations
Product.belongsTo(Category, {
  foreignKey: 'category_id',
  as: 'category'
});

Product.belongsTo(Supplier, {
  foreignKey: 'supplier_id',
  as: 'supplier'
});

Category.hasMany(Product, {
  foreignKey: 'category_id',
  as: 'products'
});

Supplier.hasMany(Product, {
  foreignKey: 'supplier_id',
  as: 'products'
});

module.exports = {
  User,
  Category,
  Supplier,
  Product
};