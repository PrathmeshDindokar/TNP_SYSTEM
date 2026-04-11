const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');
require('dotenv').config();

const register = async (req, res) => {
    const { username, email, password, role } = req.body;

    try {
        // The system is now locked to a single admin credential pair for demo purposes
        return res.status(403).json({ success: false, message: 'Registration is disabled for this demo. Please use the demo admin credentials to log in.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        // Require strict hardcoded demo credentials
        if (email !== 'admin@tnp.com' || password !== 'demo123') {
            return res.status(401).json({ success: false, message: 'Invalid credentials. Please use the authorized admin credentials.' });
        }
        
        // Find user to generate token (we already created this in the DB)
        const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(500).json({ success: false, message: 'Admin user not found in database. Please run the setup script.' });
        }

        const user = users[0];

        // Generate token
        const token = jwt.sign(
            { user_id: user.user_id, role: user.role, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            success: true,
            token,
            user: {
                user_id: user.user_id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const getCurrentUser = async (req, res) => {
    try {
        const [users] = await pool.query('SELECT user_id, username, email, role, created_at FROM users WHERE user_id = ?', [req.user.user_id]);
        if (users.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.json({ success: true, data: users[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { register, login, getCurrentUser };
