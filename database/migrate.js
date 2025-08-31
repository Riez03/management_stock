const sequelize = require('../config/database');
require('../models/associations');

async function migrate() {
  try {
    console.log('Starting database migration...');
    
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
    
    // Sync dengan alter: true untuk update schema
    await sequelize.sync({ force: false, alter: true });
    console.log('Database tables created/updated successfully.');
    
    console.log('Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
