const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is required');
}

const pool = new Pool({
  connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

const query = (text, params) => pool.query(text, params);

const connectDB = async () => {
  await query('select 1');
  console.log('Database connected');
};

module.exports = {
  connectDB,
  pool,
  query
};
