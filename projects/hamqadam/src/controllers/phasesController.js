const {db} = require('../main');

exports.getAllUsers = async (req, res) => {
    const [rows] = await db.query('SELECT * FROM users');
    res.json(rows);
};

exports.getUserById = async (req, res) => {
    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
};

exports.createUser = async (req, res) => {
    const { username, password_hash, full_name, ...rest } = req.body;
    const [result] = await db.query(
        'INSERT INTO users (username, password_hash, full_name, role, avatar_url, bio, email, phone) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [username, password_hash, full_name, rest.role || 'member', rest.avatar_url, rest.bio, rest.email, rest.phone]
    );
    res.status(201).json({ id: result.insertId });
};

exports.updateUser = async (req, res) => {
    const { username, password_hash, ...rest } = req.body;
    await db.query('UPDATE users SET username = ?, password_hash = ?, full_name = ?, avatar_url = ?, bio = ?, email = ?, phone = ?, role = ? WHERE id = ?', [
        username, password_hash, rest.full_name, rest.avatar_url, rest.bio, rest.email, rest.phone, rest.role, req.params.id
    ]);
    res.sendStatus(204);
};

exports.deleteUser = async (req, res) => {
    await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.sendStatus(204);
};
