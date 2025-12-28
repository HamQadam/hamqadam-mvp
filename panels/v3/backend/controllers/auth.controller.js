// backend/controllers/auth.controller.js
const db = require('../config/db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const JWT_SECRET = 'your-super-secret-key-for-jwt-in-production-v2';

exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required.' });
        }
        const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
        const user = rows[0];
        if (!user) return res.status(401).json({ message: 'Invalid credentials.' });

        // مقایسه رمز عبور وارد شده با هش ذخیره شده در دیتابیس
        if (await bcrypt.compare(password, user.password_hash)) {
            const accessToken = jwt.sign({ username: user.username }, JWT_SECRET, { expiresIn: '1d' });
            res.json({ accessToken });
        } else {
            res.status(401).json({ message: 'Invalid credentials.' });
        }
    } catch(err) {
        console.error("Login error:", err);
        res.status(500).json({ message: "Internal server error." });
    }
};