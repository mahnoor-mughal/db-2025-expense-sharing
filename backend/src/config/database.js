const { Pool } = require('pg');
require('dotenv').config();

// Create PostgreSQL connection pool using Supabase pooler
const pool = new Pool({
  connectionString: 'postgresql://postgres.lobqxcvnddaifxyydqdr:wepay-expense-sharing@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres',
  ssl: { rejectUnauthorized: false },
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

// Test connection
pool.on('connect', () => {
  console.log('✓ Database client connected');
});

pool.on('error', (err) => {
  console.error('❌ Unexpected error on idle database client:', err.message);
});

module.exports = pool;
