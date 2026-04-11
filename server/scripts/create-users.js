/**
 * Script to create test users for the TNP system
 * Run with: node scripts/create-users.js
 */

const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function createUsers() {
    let connection;
    
    try {
        console.log('Connecting to database...');
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'tnp_admin',
            password: process.env.DB_PASSWORD || 'tnp_pass_123',
            database: process.env.DB_NAME || 'tnp_system'
        });

        console.log('Connected successfully!\n');

        // Check if users already exist
        const [existingUsers] = await connection.query(
            'SELECT email FROM users WHERE email IN (?, ?)',
            ['tpo@example.com', 'user@example.com']
        );

        if (existingUsers.length > 0) {
            console.log('⚠️  Users already exist. Delete them first if you want to recreate.');
            console.log('Existing emails:', existingUsers.map(u => u.email).join(', '));
            return;
        }

        // Create TPO User
        console.log('Creating TPO user...');
        const tpoPassword = await bcrypt.hash('tpo123', 10);
        await connection.query(
            'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
            ['tpo_admin', 'tpo@example.com', tpoPassword, 'TPO']
        );
        console.log('✅ TPO user created');
        console.log('   Email: tpo@example.com');
        console.log('   Password: tpo123');
        console.log('   Role: TPO (Full Access)\n');

        // Create Regular User
        console.log('Creating regular User...');
        const userPassword = await bcrypt.hash('user123', 10);
        await connection.query(
            'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
            ['student_user', 'user@example.com', userPassword, 'User']
        );
        console.log('✅ Regular user created');
        console.log('   Email: user@example.com');
        console.log('   Password: user123');
        console.log('   Role: User (View Only)\n');

        console.log('🎉 All users created successfully!');
        console.log('\nYou can now login with these credentials.');
        
    } catch (error) {
        console.error('❌ Error creating users:', error.message);
        
        if (error.code === 'ER_DUP_ENTRY') {
            console.log('\n⚠️  Duplicate entry. Users may already exist.');
        } else if (error.code === 'ECONNREFUSED') {
            console.log('\n⚠️  Cannot connect to database. Make sure MySQL is running.');
        } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.log('\n⚠️  Access denied. Check your database credentials in .env file.');
        }
    } finally {
        if (connection) {
            await connection.end();
            console.log('\nDatabase connection closed.');
        }
    }
}

// Run the script
console.log('='.repeat(60));
console.log('TNP System - User Creation Script');
console.log('='.repeat(60));
console.log();

createUsers().catch(console.error);
