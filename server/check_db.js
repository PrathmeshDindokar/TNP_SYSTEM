const pool = require('./config/database');

async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Database connection successful!');
    
    // Check if tables exist
    const [rows] = await connection.query('SHOW TABLES');
    console.log(`✅ Found ${rows.length} tables in the database.`);
    
    connection.release();
    process.exit(0);
  } catch (err) {
    console.error('❌ Database connection failed. Error details:');
    console.error(err.message);
    if (err.code === 'ECONNREFUSED') {
      console.error('The database server is not running or not accessible at the configured host/port.');
    } else if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('Invalid database credentials (username/password).');
    } else if (err.code === 'ER_BAD_DB_ERROR') {
      console.error(`Database not found. Please create the database.`);
    }
    process.exit(1);
  }
}

testConnection();
