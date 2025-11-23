const { Sequelize } = require('sequelize');

// Configure database based on environment
const config = {
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  define: {
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
    paranoid: true
  }
};

// Use SQLite for development, PostgreSQL for production
if (process.env.DB_DIALECT === 'sqlite') {
  Object.assign(config, {
    dialect: 'sqlite',
    storage: process.env.DB_STORAGE || './database.sqlite'
  });
} else {
  Object.assign(config, {
    dialect: process.env.DB_DIALECT || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || 'hotel_reservation',
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  });
}

const sequelize = new Sequelize(config);

module.exports = { sequelize };
