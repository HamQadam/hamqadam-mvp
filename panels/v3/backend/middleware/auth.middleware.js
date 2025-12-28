// backend/middleware/auth.middleware.js
// -------------------------------------
// این فایل شامل میان‌افزارهای مربوط به احراز هویت است.

const jwt = require('jsonwebtoken');
const db = require('../config/db');
const JWT_SECRET = 'your-super-secret-key-for-jwt-in-production-v2';

function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (token == null) {
        // عدم وجود توکن
        return res.status(401).json({ message: "Unauthorized: No token provided" });
    }

    jwt.verify(token, JWT_SECRET, async (err, user) => {
        if (err) {
            console.error("JWT Verification Error:", err.message);
            // توکن نامعتبر است
            return res.status(403).json({ message: "Forbidden: Invalid token" });
        }

        // پس از تایید توکن، اطلاعات کاربر را از دیتابیس می‌خوانیم تا از به‌روز بودن نقش او مطمئن شویم
        try {
            const [rows] = await db.query('SELECT role, id FROM users WHERE username = ?', [user.username]);
            if (!rows[0]) {
                return res.status(403).json({ message: "Forbidden: User not found in database" });
            }
            // اضافه کردن اطلاعات کاربر (شامل نقش و آیدی دیتابیس) به آبجکت request
            req.user = { ...user, role: rows[0].role, db_id: rows[0].id };
            next();
        } catch (dbError) {
            console.error("DB error during token authentication:", dbError);
            return res.status(500).json({ message: "Internal server error during authentication" });
        }
    });
}

function isAdmin(req, res, next) {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: "Forbidden: This action requires admin privileges." });
    }
}

module.exports = { authenticateToken, isAdmin };