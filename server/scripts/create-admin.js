const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function createAdmin() {
    let connection;
    try {
        console.log('Connecting to database...');
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'sakshi@26', // Use the actual DB_PASSWORD env
            database: process.env.DB_NAME || 'tnp_system'
        });

        console.log('Connected successfully!');

        // Check if `admin@tnp.com` exists
        const [existing] = await connection.query('SELECT * FROM users WHERE email = ?', ['admin@tnp.com']);
        if (existing.length > 0) {
            console.log('⚠️ Admin user already exists. Updating password to demo123 just in case...');
            const hashedPassword = await bcrypt.hash('demo123', 10);
            await connection.query('UPDATE users SET password_hash = ? WHERE email = ?', [hashedPassword, 'admin@tnp.com']);
            console.log('✅ Admin user password updated.');
            return;
        }

        console.log('Creating Admin user...');
        const hashedPassword = await bcrypt.hash('demo123', 10);
        await connection.query(
            'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
            ['Admin', 'admin@tnp.com', hashedPassword, 'TPO']
        );
        console.log('✅ Admin user created: admin@tnp.com / demo123');

    } catch (error) {
        console.error('❌ Error creating admin user:', error);
    } finally {
        if (connection) {
            await connection.end();
            console.log('Database connection closed.');
        }
    }
}

createAdmin().catch(console.error);
