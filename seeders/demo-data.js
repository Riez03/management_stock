const { User, Category, Supplier, Product } = require('../models/associations');

async function seedDemoData() {
  try {
    console.log('Starting demo data seeding...');
    
    // Create demo user
    const [demoUser, userCreated] = await User.findOrCreate({
      where: { email: 'admin@stockify.com' },
      defaults: {
        name: 'Admin User',
        email: 'admin@stockify.com',
        password: 'password123'
      }
    });

    if (userCreated) {
      console.log('Demo user created successfully');
    } else {
      console.log('Demo user already exists');
    }

    // Create categories
    const categories = await Promise.all([
      Category.findOrCreate({
        where: { name: 'Electronics' },
        defaults: { name: 'Electronics', description: 'Electronic devices and accessories' }
      }),
      Category.findOrCreate({
        where: { name: 'Furniture' },
        defaults: { name: 'Furniture', description: 'Office and home furniture' }
      }),
      Category.findOrCreate({
        where: { name: 'Stationery' },
        defaults: { name: 'Stationery', description: 'Office supplies and stationery items' }
      })
    ]);

    console.log('Categories created/verified');

    // Create suppliers
    const suppliers = await Promise.all([
      Supplier.findOrCreate({
        where: { name: 'Tech Supplier Inc' },
        defaults: {
          name: 'Tech Supplier Inc',
          email: 'contact@techsupplier.com',
          phone: '+1-555-0123',
          address: '123 Tech Street, Silicon Valley, CA'
        }
      }),
      Supplier.findOrCreate({
        where: { name: 'Office Furniture Co' },
        defaults: {
          name: 'Office Furniture Co',
          email: 'sales@officefurniture.com',
          phone: '+1-555-0124',
          address: '456 Furniture Ave, New York, NY'
        }
      })
    ]);

    console.log('Suppliers created/verified');

    console.log('Demo data seeded successfully!');
  } catch (error) {
    console.error('Error seeding demo data:', error);
    throw error;
  }
}

module.exports = { seedDemoData };

