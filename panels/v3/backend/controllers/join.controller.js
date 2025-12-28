// backend/controllers/join.controller.js
const { JSDOM } = require('jsdom');
const createDOMPurify = require('dompurify');
const window = new JSDOM('').window;
const DOMPurify = createDOMPurify(window);

exports.submitRequest = async (req, res) => {
    try {
        const { name, contact, skills, message } = req.body;
        // Sanitize inputs
        const cleanName = DOMPurify.sanitize(name);
        const cleanContact = DOMPurify.sanitize(contact);
        const cleanSkills = DOMPurify.sanitize(skills);
        const cleanMessage = DOMPurify.sanitize(message);

        const sql = `INSERT INTO join_requests (name, contact, skills, message) VALUES (?, ?, ?, ?)`;
        const [result] = await db.query(sql, [cleanName, cleanContact, cleanSkills, cleanMessage]);
        res.status(201).json({ message: "Request submitted successfully", id: result.insertId });
    } catch(err) {
        res.status(400).json({ error: err.message });
    }
};

exports.approveRequest = async (req, res) => {
    const dbConnection = await db.getConnection();
    try {
        await dbConnection.beginTransaction();

        const { id } = req.params;
        const { username, password, roles, confirmed, responsibilities } = req.body;

        const [rows] = await dbConnection.query('SELECT * FROM join_requests WHERE id = ?', [id]);
        const request = rows[0];
        if (!request) {
            await dbConnection.rollback();
            return res.status(404).json({ message: "Request not found." });
        }

        const [existingUser] = await dbConnection.query('SELECT id FROM users WHERE username = ?', [username]);
        if (existingUser.length > 0) {
            await dbConnection.rollback();
            return res.status(409).json({ message: "Username already exists." });
        }

        const SALT_ROUNDS = 10;
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        const [newUserResult] = await dbConnection.query(`INSERT INTO users (username, password_hash, role) VALUES (?, ?, 'member')`, [username, hashedPassword]);
        const newUserId = newUserResult.insertId;

        const newMemberId = `m${Date.now()}`;
        await dbConnection.query("INSERT INTO team_members (id, name, user_id, confirmed) VALUES (?, ?, ?, ?)", [newMemberId, request.name, newUserId, confirmed || false]);

        for (const role of roles) {
            await dbConnection.query("INSERT INTO roles (member_id, title, tag) VALUES (?, ?, ?)", [newMemberId, role.title, role.tag]);
        }

        // افزودن مسئولیت‌ها
        if (responsibilities && responsibilities.fa) {
            for (const resp of responsibilities.fa) {
                await dbConnection.query("INSERT INTO responsibilities (member_id, lang, description) VALUES (?, ?, ?)", [newMemberId, 'fa', DOMPurify.sanitize(resp)]);
            }
        }
        if (responsibilities && responsibilities.en) {
            for (const resp of responsibilities.en) {
                await dbConnection.query("INSERT INTO responsibilities (member_id, lang, description) VALUES (?, ?, ?)", [newMemberId, 'en', DOMPurify.sanitize(resp)]);
            }
        }

        await dbConnection.query('DELETE FROM join_requests WHERE id = ?', [id]);

        await dbConnection.commit();
        res.json({ message: "Request approved, user and member created.", username, password });

    } catch (err) {
        await dbConnection.rollback();
        console.error("Approval Error: ", err);
        res.status(500).json({ error: err.message });
    } finally {
        dbConnection.release();
    }
};

exports.deleteRequest = async (req, res) => {
    try {
        const [result] = await db.query(`DELETE FROM join_requests WHERE id = ?`, [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Request not found" });
        res.json({ message: "Request deleted" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};