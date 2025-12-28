// ---------------------------------
// |     Authentication Logic      |
// ---------------------------------
const jwt = require('jsonwebtoken');
const {JWT_SECRET } = require('./config');
const {db} = require('./main');

function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (token == null) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, async (err, user) => {
        if (err) {
            console.error("JWT Verification Error:", err.message);
            return res.sendStatus(403);
        }

        // --- FIXED: Fetch user role and ID from DB and attach to req.user ---
        try {
            const [rows] = await db.query('SELECT role, id FROM users WHERE username = ?', [user.username]);
            if (!rows[0]) return res.sendStatus(403);
            req.user = { ...user, role: rows[0].role, db_id: rows[0].id };
            next();
        } catch (dbError) {
            console.error("DB error during token auth:", dbError);
            return res.sendStatus(500);
        }
    });
}

function isAdmin(req, res, next) {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: "Forbidden: Admins only" });
    }
}

module.exports = {
    authenticateToken,
    isAdmin
}