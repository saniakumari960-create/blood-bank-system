const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

// Register new user
const register = async (req, res) => {
    try {
        const { username, password, full_name, role, email, phone } = req.body;

        // Check if user exists
        const [existing] = await pool.query('SELECT * FROM system_users WHERE username = ?', [username]);
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Username already exists.' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Insert user
        const [result] = await pool.query(
            'INSERT INTO system_users (username, password_hash, full_name, role, email, phone) VALUES (?, ?, ?, ?, ?, ?)',
            [username, hashedPassword, full_name, role || 'Staff', email || null, phone || null]
        );

        // Generate token
        const token = jwt.sign(
            { id: result.insertId, username, role: role || 'Staff' },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE }
        );

        res.status(201).json({
            success: true,
            message: 'User registered successfully.',
            token,
            user: { id: result.insertId, username, full_name, role: role || 'Staff' }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed.' });
    }
};

const login = async (req, res) => {
    try {
        const { username, password } = req.body;

        // FOR DEMO ONLY - Direct check
        const validUsers = {
            'admin': { password: 'password123', role: 'Admin', full_name: 'Administrator' },
            'staff': { password: 'password123', role: 'Staff', full_name: 'Blood Bank Staff' },
            'doctor': { password: 'password123', role: 'Doctor', full_name: 'Dr. Sharma' }
        };

        if (validUsers[username] && validUsers[username].password === password) {
            const token = jwt.sign(
                { username, role: validUsers[username].role },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRE }
            );

            return res.json({
                success: true,
                message: 'Login successful.',
                token,
                user: {
                    username,
                    full_name: validUsers[username].full_name,
                    role: validUsers[username].role
                }
            });
        }

        return res.status(401).json({ error: 'Invalid username or password.' });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed.' });
    }
};

// Get current user
const getCurrentUser = async (req, res) => {
    try {
        const [users] = await pool.query(
            'SELECT user_id, username, full_name, role, email, phone, last_login FROM system_users WHERE user_id = ?',
            [req.user.id]
        );
        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found.' });
        }
        res.json(users[0]);
    } catch (error) {
        res.status(500).json({ error: 'Failed to get user.' });
    }
};

// Logout (client-side only - token invalidation handled by client)
const logout = (req, res) => {
    res.json({ success: true, message: 'Logged out successfully.' });
};

module.exports = { register, login, getCurrentUser, logout };