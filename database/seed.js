const sequelize = require('../config/database');
const { User, Category, Supplier, Product } = require('../models/associations');

async function seed() {
  try {
    console.log('Starting database seeding...');
    
    // Create admin user
    const adminUser = await User.findOrCreate({
      where: { email: 'admin@stockify.com' },
      defaults: {
        name: 'Admin User',
        email: 'admin@stockify.com',
        password: 'password123',
        role: 'admin'
      }
    });

    // Create manajer user
    const manajerUser = await User.findOrCreate({
      where: { email: 'staff@stockify.com' },
      defaults: {
        name: 'Manajer User',
        email: 'manajer@stockify.com',
        password: 'password123',
        role: 'manajer_gudang'
      }
    });

    // Create staff user
    const staffUser = await User.findOrCreate({
      where: { email: 'staff@stockify.com' },
      defaults: {
        name: 'Staff User',
        email: 'staff@stockify.com',
        password: 'password123',
        role: 'staff_gudang'
      }
    });

    // Create categories
    const categories = await Category.bulkCreate([
      { name: 'Electronics', description: 'Electronic devices and accessories' },
      { name: 'Clothing', description: 'Apparel and fashion items' },
      { name: 'Books', description: 'Books and educational materials' }
    ], { ignoreDuplicates: true });

    // Create suppliers
    const suppliers = await Supplier.bulkCreate([
      {
        name: 'Tech Supplier Inc',
        contact_person: 'John Doe',
        email: 'john@techsupplier.com',
        phone: '+1234567890',
        address: '123 Tech Street, Silicon Valley'
      },
      {
        name: 'Fashion World Ltd',
        contact_person: 'Jane Smith',
        email: 'jane@fashionworld.com',
        phone: '+0987654321',
        address: '456 Fashion Ave, New York'
      }
    ], { ignoreDuplicates: true });

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seed();