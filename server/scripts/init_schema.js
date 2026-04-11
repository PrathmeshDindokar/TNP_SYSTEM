const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: '../.env' });

const initSchema = async () => {
    let connection;
    try {
        console.log('Connecting to database...');
        // Enable multiple statements to run the entire schema file
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'sakshi@26',
            multipleStatements: true
        });

        console.log('Connected! Creating database if needed...');
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'tnp_system'}`);
        await connection.query(`USE ${process.env.DB_NAME || 'tnp_system'}`);

        console.log('Reading schema file (updated_schema.sql)...');
        const schemaPath = path.join(__dirname, '../../database/updated_schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        console.log('Executing schema SQL...');
        await connection.query(schemaSql);

        console.log('Schema created successfully!');
        console.log('You can now run "node scripts/seed.js" to populate data.');

    } catch (error) {
        console.error('Schema initialization failed:', error);
    } finally {
        if (connection) await connection.end();
    }
};

initSchema();
