// ---------------------------------
// |          API Routes           |
// ---------------------------------

const {app, db} = require("./main");
const {authenticateToken, isAdmin} = require("./authentication");
const {upload} = require("./file-upload");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
// --- ADDED: For sanitizing HTML content to prevent XSS ---
const createDOMPurify = require('dompurify');
const { JSDOM } = require('jsdom');
const window = new JSDOM('').window;
const DOMPurify = createDOMPurify(window);
const path = require('path');
const express = require('express');
const {SALT_ROUNDS, JWT_SECRET} = require("./config");

// --- Public ---
app.get("/api/public-data", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM app_content WHERE content_key IN ('appName', appDesctiption)"
        );
        const content = {fa: {}, en: {}};
        rows.forEach(item => {
            content[item.lang][item.content_key] = item.value
        });
        res.json(content)
    } catch (err) {
        console.error("Error fetching public seed:", err);
        res.status(500).json({error: "Failed to fetch public seed."});
    }
});

// --- Auth ---
app.post("/api/login", async (req, res) => {
    try {
        const {username, password} = req.body;
        if (!username || !password) {
            return res.status(400).json({message: "Username and password are required."});
        }
        const [rows] = await db.query(
            "SELECT * FROM users WHERE username = ?", [username],
        )
        const user = rows[0];
        if (!user) return res.status(401).json({message: "Invalid credentials."});

        if (await bcrypt.compare(password, user.password)) {
            const accessToken = jwt.sign({username: user.username }, JWT_SECRET, {expiresIn: "1d"});
            res.json({accessToken});
        } else {
            res.status(401).json({message: "Invalid credentials."});
        }
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({message: "Internal Server Error"});
    }
});

// == Main Data Fetching Route (Authenticated) ---
app.get('/api/data', authenticateToken, async (req, res) => {
    try {
        const lang = req.query.lang || 'fa';

        const [
            [settingsRows],
            [teamMembers],
            [roles],
            [responsibilities],
            [tasks],
            [dbPhases],
            [dbFeatures],
            [dbScenarios],
            [dbWeeks],
            [joinRequests],
            [dbContent]
        ] = await Promise.all([
            db.query("SELECT * FROM settings"),
            db.query("SELECT id, name, user_id, avatar_url, confirmed FROM team_members"),
            db.query("SELECT * FROM roles"),
            db.query(`SELECT member_id, description FROM responsibilities WHERE lang = ?`, [lang]),
            db.query("SELECT * FROM tasks"),
            db.query("SELECT * FROM phases ORDER BY start_date ASC"),
            db.query("SELECT * FROM features"),
            db.query("SELECT * FROM scenarios"),
            db.query("SELECT * FROM weeks"),
            db.query("SELECT * FROM join_requests"),
            db.query("SELECT * FROM app_content")
        ]);

        const content = { fa: {}, en: {} };
        dbContent.forEach(item => {
            content[item.lang][item.content_key] = item.value;
        });

        teamMembers.forEach(member => {
            member.roles = roles.filter(role => role.member_id === member.id);
            member.responsibilities = responsibilities.filter(resp => resp.member_id === member.id).map(r => r.description);
        });

        const phases = dbPhases.map(phase => ({
            ...phase,
            features: {
                fa: dbFeatures.filter(f => f.phase_id === phase.id).map(f => f.description_fa),
                en: dbFeatures.filter(f => f.phase_id === phase.id).map(f => f.description_en)
            },
            scenarios: {
                fa: dbScenarios.filter(s => s.phase_id === phase.id).map(s => s.description_fa),
                en: dbScenarios.filter(s => s.phase_id === phase.id).map(s => s.description_en)
            },
            weeks: {
                fa: dbWeeks.filter(w => w.phase_id === phase.id).sort((a,b) => a.week_num - b.week_num).map(w => ({num: w.week_num, desc: w.description_fa})),
                en: dbWeeks.filter(w => w.phase_id === phase.id).sort((a,b) => a.week_num - b.week_num).map(w => ({num: w.week_num, desc: w.description_en}))
            }
        }));

        const data = {
            user: { username: req.user.username, id: req.user.db_id, role: req.user.role },
            settings: settingsRows.reduce((acc, row) => ({...acc, [row.key]: row.value }), {}),
            team: teamMembers,
            tasks,
            phases,
            joinRequests: req.user.role === 'admin' ? joinRequests : [],
            content
        };

        res.json(data);
    } catch (err) {
        console.error("Error fetching app seed:", err);
        res.status(500).json({ error: "Failed to fetch application seed." });
    }
});

// --- Task Routes ---
app.post('/api/tasks', authenticateToken, async (req, res) => {
    try {
        const { title, description, assignee_id, team, phaseId } = req.body;
        const newTaskId = `t${Date.now()}`;
        const creator_id = req.user.db_id; // --- ADDED: Track creator
        const sql = `INSERT INTO tasks (id, title, description, assignee_id, team, phase_id, status, creator_id) VALUES (?, ?, ?, ?, ?, ?, 'todo', ?)`;
        await db.query(sql, [newTaskId, title, description, assignee_id || null, team, phaseId, creator_id]);
        res.status(201).json({ message: "Task created successfully" });
    } catch(err) {
        console.error("Error creating task:", err);
        res.status(400).json({ error: err.message });
    }
});

// --- FIXED: Task update authorization now checks admin, assignee, OR creator ---
app.put('/api/tasks/:id', authenticateToken, async (req, res) => {
    try {
        const { title, description, assignee_id, status } = req.body;
        const taskId = req.params.id;

        if (req.user.role !== 'admin') {
            const [taskRows] = await db.query(`SELECT t.creator_id, tm.user_id as assignee_user_id FROM tasks t LEFT JOIN team_members tm ON t.assignee_id = tm.id WHERE t.id = ?`, [taskId]);
            if (taskRows.length === 0) return res.status(404).json({ message: "Task not found." });
            const task = taskRows[0];
            const isAssignee = task.assignee_user_id && task.assignee_user_id === req.user.db_id;
            const isCreator = task.creator_id && task.creator_id === req.user.db_id;
            if (!isAssignee && !isCreator) {
                return res.status(403).json({ message: "Forbidden: You can only edit your own tasks or tasks assigned to you." });
            }
        }

        const sql = `UPDATE tasks SET title = ?, description = ?, assignee_id = ?, status = ? WHERE id = ?`;
        await db.query(sql, [title, description, assignee_id || null, status, taskId]);
        res.json({ message: "Task updated successfully" });
    } catch(err) {
        console.error("Error updating task:", err);
        res.status(500).json({ error: err.message });
    }
});

// --- FIXED: Task status update authorization now checks admin, assignee, OR creator ---
app.put('/api/tasks/:id/status', authenticateToken, async (req, res) => {
    try {
        const { status } = req.body;
        const taskId = req.params.id;

        if (req.user.role !== 'admin') {
            const [taskRows] = await db.query(`SELECT t.creator_id, tm.user_id as assignee_user_id FROM tasks t LEFT JOIN team_members tm ON t.assignee_id = tm.id WHERE t.id = ?`, [taskId]);
            if (taskRows.length === 0) return res.status(404).json({ message: "Task not found." });
            const task = taskRows[0];
            const isAssignee = task.assignee_user_id && task.assignee_user_id === req.user.db_id;
            const isCreator = task.creator_id && task.creator_id === req.user.db_id;
            if (!isAssignee && !isCreator) {
                return res.status(403).json({ message: "Forbidden: You can only change status of your own tasks or tasks assigned to you." });
            }
        }

        const [result] = await db.query(`UPDATE tasks SET status = ? WHERE id = ?`, [status, taskId]);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Task not found" });
        res.json({ message: "Task status updated" });
    } catch(err) {
        console.error("Error updating task status:", err);
        res.status(500).json({ error: err.message });
    }
});


// --- Team and Member Routes ---
// --- FIXED: Robust authorization check using user_id ---
app.post('/api/team-members/:id/avatar', authenticateToken, upload.single('avatar'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: 'No file uploaded.'});
        const memberId = req.params.id;

        if (req.user.role !== 'admin') {
            const [memberRows] = await db.query('SELECT user_id FROM team_members WHERE id = ?', [memberId]);
            if (memberRows.length === 0) return res.status(404).json({ message: "Member not found." });
            if (memberRows[0].user_id !== req.user.db_id) {
                return res.status(403).json({ message: "Forbidden: You can only change your own avatar." });
            }
        }

        const avatarUrl = `/uploads/${req.file.filename}`;
        await db.query(`UPDATE team_members SET avatar_url = ? WHERE id = ?`, [avatarUrl, memberId]);
        res.json({ message: "Avatar updated", avatarUrl });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

// --- FIXED: Allows a user to confirm themselves, not just admin ---
app.put('/api/team-members/:id/confirm', authenticateToken, async (req, res) => {
    try {
        const memberId = req.params.id;
        const [memberRows] = await db.query('SELECT user_id FROM team_members WHERE id = ?', [memberId]);

        if (memberRows.length === 0) {
            return res.status(404).json({ message: "Member not found" });
        }

        // A user can confirm themselves. An admin can confirm anyone.
        if (req.user.role !== 'admin' && memberRows[0].user_id !== req.user.db_id) {
            return res.status(403).json({ message: "Forbidden: You can only confirm your own role."});
        }

        const [result] = await db.query(`UPDATE team_members SET confirmed = 1 WHERE id = ?`, [memberId]);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Member not found" });
        res.json({ message: "Member confirmed" });
    } catch(err) {
        console.error("Confirmation error:", err);
        res.status(400).json({ error: err.message });
    }
});


// --- New Project Request Routes ---
app.post('/api/project-requests', async (req, res) => { // Public endpoint
    try {
        const { name, title, vision, contact } = req.body;
        const sql = `INSERT INTO project_requests (name, contact, title, vision) VALUES (?, ?, ?, ?)`;
        const [result] = await db.query(sql, [name, contact, title, vision]);
        res.status(201).json({ message: "Request submitted successfully", id: result.insertId });
    } catch(err) {
        res.status(400).json({ error: err.message });
    }
});

// --- Join Request Routes ---
app.post('/api/join-requests', async (req, res) => { // Public endpoint
    try {
        const { name, contact, project, skills, message } = req.body;
        const sql = `INSERT INTO join_requests (name, project, contact, skills, message) VALUES (?, ?, ?, ?, ?)`;
        const [result] = await db.query(sql, [name, project, contact, skills, message]);
        res.status(201).json({ message: "Request submitted successfully", id: result.insertId });
    } catch(err) {
        res.status(400).json({ error: err.message });
    }
});

// --- FIXED: Approval flow now accepts and creates initial responsibilities ---
app.post('/api/join-requests/:id/approve', authenticateToken, isAdmin, async (req, res) => {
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

        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        const [newUserResult] = await dbConnection.query(`INSERT INTO users (username, password_hash, role) VALUES (?, ?, 'member')`, [username, hashedPassword]);
        const newUserId = newUserResult.insertId;

        const newMemberId = `m${Date.now()}`;
        await dbConnection.query("INSERT INTO team_members (id, name, user_id, confirmed) VALUES (?, ?, ?, ?)", [newMemberId, request.name, newUserId, confirmed || false]);

        for (const role of roles) {
            await dbConnection.query("INSERT INTO roles (member_id, title, tag) VALUES (?, ?, ?)", [newMemberId, role.title, role.tag]);
        }

        // Add responsibilities
        if (responsibilities && responsibilities.fa) {
            for (const resp of responsibilities.fa) {
                await dbConnection.query("INSERT INTO responsibilities (member_id, lang, description) VALUES (?, ?, ?)", [newMemberId, 'fa', resp]);
            }
        }
        if (responsibilities && responsibilities.en) {
            for (const resp of responsibilities.en) {
                await dbConnection.query("INSERT INTO responsibilities (member_id, lang, description) VALUES (?, ?, ?)", [newMemberId, 'en', resp]);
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
});

app.delete('/api/join-requests/:id', authenticateToken, isAdmin, async (req, res) => {
    try {
        const [result] = await db.query(`DELETE FROM join_requests WHERE id = ?`, [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Request not found" });
        res.json({ message: "Request deleted" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// --- Settings and Content Routes ---
app.put('/api/settings/active-phase', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { phaseId } = req.body;
        await db.query("UPDATE settings SET value = ? WHERE `key` = 'activePhaseId'", [phaseId]);
        res.json({ message: "Active phase updated" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// --- ADDED: CMS route for updating content ---
app.put('/api/content', authenticateToken, isAdmin, async (req, res) => {
    const { lang, updates } = req.body;
    if (!lang || !Array.isArray(updates)) {
        return res.status(400).json({ message: "Invalid request body." });
    }

    const dbConnection = await db.getConnection();
    try {
        await dbConnection.beginTransaction();

        for (const update of updates) {
            // --- SECURITY: Sanitize HTML content before saving ---
            const cleanHTML = DOMPurify.sanitize(update.value);

            await dbConnection.query(
                `INSERT INTO app_content (content_key, lang, value) VALUES (?, ?, ?)
                 ON DUPLICATE KEY UPDATE value = ?`,
                [update.key, lang, cleanHTML, cleanHTML]
            );
        }

        await dbConnection.commit();
        res.json({ message: "Content updated successfully." });
    } catch(err) {
        await dbConnection.rollback();
        console.error("Content update error:", err);
        res.status(500).json({ error: "Failed to update content." });
    } finally {
        dbConnection.release();
    }
});

// ==========================
// USERS & TEAMS
// ==========================

// --- Serve Main App ---
app.use(express.static(path.join(__dirname, "../public")));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
app.get(/^((?!\/api).)*$/, (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});