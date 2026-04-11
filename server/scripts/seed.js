const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '../.env' }); // Adjust path to reach server root .env

const seedData = async () => {
    let connection;
    try {
        console.log('Connecting to database...');
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'sakshi@26',
            database: process.env.DB_NAME || 'tnp_system'
        });

        console.log('Connected! Seeding data...');

        // Disable foreign key checks to clear users
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');
        
        // Clear existing users to ensure fresh credentials
        await connection.query('DELETE FROM users');
        console.log('Cleared existing users');
        
        // Re-enable foreign key checks
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');

        // 1. Users - Insert with correct credentials
        const users = [
            { username: 'tpo_admin', email: 'tpo@example.com', role: 'TPO', password: 'tpo123' },
            { username: 'student_user', email: 'user@example.com', role: 'User', password: 'user123' }
        ];

        for (const u of users) {
            try {
                // Hash password for this user
                const salt = await bcrypt.genSalt(10);
                const passwordHash = await bcrypt.hash(u.password, salt);
                
                await connection.query(
                    'INSERT IGNORE INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
                    [u.username, u.email, passwordHash, u.role]
                );
                console.log(`User created: ${u.email} (${u.role}) - Password: ${u.password}`);
            } catch (err) {
                if (err.code !== 'ER_DUP_ENTRY') {
                    console.log(`User exists or error: ${u.email}`);
                }
            }
        }

        // 2. Sample Master Companies
        const masterCompanies = [
            {
                company_name: 'Google',
                company_type: 'MNC',
                city: 'Bangalore',
                area: 'Koramangala',
                branch: 'CSE,IT,ECE',
                package: 45.00,
                bond: 'No',
                hr_name: 'John Doe',
                hr_contact: '9876543210',
                hr_email: 'hr@google.com',
                skills: 'Python,Java,ML',
                remarks: 'Top recruiter',
                visit_year: 2024,
                visit_date: '2024-09-15',
                industrial_visit: 'No',
                scope: 'Placement',
                company_website: 'https://google.com',
                company_status: 'Upcoming',
                status_color: 'Green'
            },
            {
                company_name: 'Microsoft',
                company_type: 'MNC',
                city: 'Hyderabad',
                area: 'Gachibowli',
                branch: 'CSE,IT,ECE,MECH',
                package: 38.00,
                bond: 'No',
                hr_name: 'Jane Smith',
                hr_contact: '9876543211',
                hr_email: 'careers@microsoft.com',
                skills: 'C++,Java,Cloud',
                remarks: 'Good work culture',
                visit_year: 2024,
                visit_date: '2024-10-01',
                industrial_visit: 'No',
                scope: 'Both',
                company_website: 'https://microsoft.com',
                company_status: 'Upcoming',
                status_color: 'Green'
            },
            {
                company_name: 'TCS',
                company_type: 'MNC',
                city: 'Pune',
                area: 'Hinjewadi',
                branch: 'CSE,IT,ECE,MECH,CIVIL',
                package: 7.00,
                bond: 'Yes',
                hr_name: 'Raj Kumar',
                hr_contact: '9876543212',
                hr_email: 'recruit@tcs.com',
                skills: 'Java,Python,SQL',
                remarks: 'Mass recruiter',
                visit_year: 2024,
                visit_date: '2024-08-20',
                industrial_visit: 'No',
                scope: 'Placement',
                company_website: 'https://tcs.com',
                company_status: 'Already Visited',
                status_color: 'Red'
            }
        ];

        for (const c of masterCompanies) {
            const [exists] = await connection.query('SELECT * FROM master_companies WHERE company_name = ?', [c.company_name]);
            if (exists.length === 0) {
                await connection.query(
                    `INSERT INTO master_companies (
                        company_name, company_type, city, area, branch, package, bond,
                        hr_name, hr_contact, hr_email, skills, remarks, visit_year,
                        visit_date, industrial_visit, scope, company_website,
                        company_status, status_color
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        c.company_name, c.company_type, c.city, c.area, c.branch, c.package, c.bond,
                        c.hr_name, c.hr_contact, c.hr_email, c.skills, c.remarks, c.visit_year,
                        c.visit_date, c.industrial_visit, c.scope, c.company_website,
                        c.company_status, c.status_color
                    ]
                );
                console.log(`Master Company created: ${c.company_name}`);
            } else {
                console.log(`Master Company exists: ${c.company_name}`);
            }
        }

        console.log('\n--- SEEDING COMPLETE ---');
        console.log('Login Credentials (Password for all: demo123):');
        console.log('TPO User: tpo@tnp.com');
        console.log('Regular User: user@tnp.com');

    } catch (error) {
        console.error('Seeding failed:', error);
    } finally {
        if (connection) await connection.end();
    }
};

seedData();

