// ---------------------------------
// |  Imports and Configuration    |
// ---------------------------------
const express = require('express');
const mysql = require('mysql2/promise');
const multer = require('multer');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'your-super-secret-key-for-jwt-in-production-v2';
const SALT_ROUNDS = 10;

// MySQL connection configuration
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: 'your_strong_password', // <<<--- IMPORTANT: Use the password you set in the docker command
    database: 'hamqadam_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4'
};

// ---------------------------------
// |        Middleware Setup       |
// ---------------------------------
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ---------------------------------
// |     Database Initialization   |
// ---------------------------------
const db = mysql.createPool(dbConfig);

(async () => {
    try {
        console.log("Connecting to the MySQL database...");
        const connection = await db.getConnection();
        console.log("Successfully connected to the MySQL database.");
        connection.release();

        await createTables();
        await seedDatabase();
    } catch (err) {
        console.error("Error connecting to or initializing the database:", err.message);
        process.exit(1);
    }
})();


async function createTables() {
    // New table for dynamic text content
    const createAppContentTable = `
    CREATE TABLE IF NOT EXISTS app_content (
        id INT PRIMARY KEY AUTO_INCREMENT,
        content_key VARCHAR(255) NOT NULL,
        lang VARCHAR(5) NOT NULL,
        value TEXT,
        UNIQUE KEY unique_key_lang (content_key, lang)
    )`;

    const createStatements = [
        `CREATE TABLE IF NOT EXISTS users (id INT PRIMARY KEY AUTO_INCREMENT, username VARCHAR(255) UNIQUE NOT NULL, password_hash VARCHAR(255) NOT NULL)`,
        `CREATE TABLE IF NOT EXISTS team_members (id VARCHAR(255) PRIMARY KEY, name VARCHAR(255) NOT NULL, avatar_url VARCHAR(255), confirmed BOOLEAN NOT NULL DEFAULT false)`,
        `CREATE TABLE IF NOT EXISTS roles (id INT PRIMARY KEY AUTO_INCREMENT, member_id VARCHAR(255), title VARCHAR(255), tag VARCHAR(255), FOREIGN KEY(member_id) REFERENCES team_members(id) ON DELETE CASCADE)`,
        `CREATE TABLE IF NOT EXISTS responsibilities (id INT PRIMARY KEY AUTO_INCREMENT, member_id VARCHAR(255), description TEXT, FOREIGN KEY(member_id) REFERENCES team_members(id) ON DELETE CASCADE)`,
        `CREATE TABLE IF NOT EXISTS phases (id VARCHAR(255) PRIMARY KEY, title_fa TEXT, title_en TEXT, goal_fa TEXT, goal_en TEXT, duration INT, start_date DATE, end_date DATE)`,
        `CREATE TABLE IF NOT EXISTS features (id INT PRIMARY KEY AUTO_INCREMENT, phase_id VARCHAR(255), description_fa TEXT, description_en TEXT, FOREIGN KEY(phase_id) REFERENCES phases(id) ON DELETE CASCADE)`,
        `CREATE TABLE IF NOT EXISTS scenarios (id INT PRIMARY KEY AUTO_INCREMENT, phase_id VARCHAR(255), description_fa TEXT, description_en TEXT, FOREIGN KEY(phase_id) REFERENCES phases(id) ON DELETE CASCADE)`,
        `CREATE TABLE IF NOT EXISTS weeks (id INT PRIMARY KEY AUTO_INCREMENT, phase_id VARCHAR(255), week_num INT, description_fa TEXT, description_en TEXT, FOREIGN KEY(phase_id) REFERENCES phases(id) ON DELETE CASCADE)`,
        `CREATE TABLE IF NOT EXISTS tasks (id VARCHAR(255) PRIMARY KEY, title TEXT, description TEXT, status VARCHAR(50) NOT NULL DEFAULT 'todo', team VARCHAR(50), phase_id VARCHAR(255), assignee_id VARCHAR(255), FOREIGN KEY(phase_id) REFERENCES phases(id), FOREIGN KEY(assignee_id) REFERENCES team_members(id) ON DELETE SET NULL)`,
        `CREATE TABLE IF NOT EXISTS join_requests (id INT PRIMARY KEY AUTO_INCREMENT, name VARCHAR(255) NOT NULL, contact VARCHAR(255), skills TEXT, message TEXT)`,
        `CREATE TABLE IF NOT EXISTS settings (\`key\` VARCHAR(255) PRIMARY KEY, value TEXT)`,
        createAppContentTable
    ];

    try {
        for (const statement of createStatements) {
            await db.query(statement);
        }
        console.log("Tables are ready or already exist.");
    } catch (err) {
        console.error("Error creating tables:", err.message);
        throw err;
    }
}

async function seedDatabase() {
    const [rows] = await db.query("SELECT COUNT(*) as count FROM settings");
    if (rows[0].count > 0) return console.log("Database already seeded.");

    console.log("Seeding database with initial dynamic seed...");

    try {
        // Seed App Content
        const content = {
            appName: { fa: "هم‌قدم", en: "Ham-Qadam" },
            appDescription: { fa: "پلتفرم مدیریت و توسعه پروژه شما", en: "Your Project Management & Development Platform" },
            proposal_vision_title: { fa: "چشم‌انداز", en: "Vision" },
            proposal_vision_text: { fa: "هم‌قدم، بستری برای پرورش همکاری، تسهیل شکل‌گیری و پیشرفت کار تیمی، و فراهم آوردن محیطی برای ارائه، کشف و توسعه ایده‌ها، پروژه‌ها و محصولات است.", en: "Ham-Qadam is a platform for fostering collaboration, facilitating team formation and progress, and providing an environment for presenting, discovering, and developing ideas, projects, and products." },
            proposal_mission_title: { fa: "ماموریت", en: "Mission" },
            proposal_mission_text: { fa: "هدف اصلی، ساخت یک پلتفرم آنلاین است که در آن افراد بتوانند تیم تشکیل دهند، پروژه‌ها را آغاز و مدیریت کنند، دانش خود را به اشتراک بگذارند و مسیر یادگیری و حرفه‌ای خود را پیش ببرند.", en: "The main goal is to build an online platform where individuals can form teams, initiate and manage projects, share their knowledge, and advance their learning and professional careers." },
            docs_arch_p1: { fa: "سیستم هم‌قدم از یک معماری سه لایه سرویس‌گرا بهره می‌برد. تمام منطق‌ها در **هسته مرکزی (Backend)** متمرکز شده و کلاینت‌ها (**وب** و **ربات**) صرفاً مصرف‌کننده و ارائه‌دهنده این منطق‌ها هستند.", en: "The Ham-Qadam system utilizes a three-tier service-oriented architecture. All logic is centralized in the **Core Backend**, and clients (**Web** and **Bot**) are merely consumers and presenters of this logic." },
            docs_entity_user: { fa: "کاربر سیستم که می‌تواند عضو تیم‌ها باشد.", en: "A system user who can be a member of teams." },
            docs_entity_team: { fa: "گروهی از کاربران که برای یک هدف مشترک کار می‌کنند.", en: "A group of users working towards a common goal." },
            docs_entity_phase: { fa: "یک فاز اصلی از پروژه با اهداف و ویژگی‌های مشخص.", en: "A major phase of the project with specific goals and features." },
            docs_entity_task: { fa: "یک کار یا وظیفه مشخص در یک فاز و هفته که به فردی تخصیص داده شده.", en: "A specific task or duty within a phase and week, assigned to an individual." },
            docs_user_story: {
                fa: JSON.stringify(["سارا از طریق صفحه ورود وارد پلتفرم می‌شود.", "او ابتدا از بخش «پروپوزال محصول» دیدن می‌کند.", "سپس به بخش «تیم» رفته، با اعضا و نقش‌هایشان آشنا می‌شود.", "او در «تایم‌لاین» نگاهی به نقشه راه کلی می‌اندازد.", "در نهایت وارد «بورد تسک‌ها» شده و تسک مربوطه را به ستون «در حال انجام» منتقل می‌کند."]),
                en: JSON.stringify(["Sarah logs into the platform.", "She first visits the 'Product Proposal' section.", "Next, she goes to the 'Team' section to get acquainted with members and their roles.", "In the 'Timeline', she reviews the overall roadmap.", "Finally, she enters the 'Task Board' and moves her assigned task to 'In Progress'."])
            },
        };

        const contentInsert = "INSERT INTO app_content (content_key, lang, value) VALUES ?";
        const contentValues = [];
        for (const key in content) {
            contentValues.push([key, 'fa', content[key].fa]);
            contentValues.push([key, 'en', content[key].en]);
        }
        await db.query(contentInsert, [contentValues]);

        // Seed Users, Teams, Tasks, etc.
        const hashedPassword = await bcrypt.hash('1234', SALT_ROUNDS);
        await db.query(`INSERT INTO users (username, password_hash) VALUES (?, ?)`, ['demo', hashedPassword]);

        const team = {
            m1: { id: "m1", name: "مهدی", confirmed: true, roles: [{fa: "رهبر تیم", en: "Team Lead", tag: "lead"}, {fa: "توسعه‌دهنده بک‌اند", en: "Backend Developer", tag: "backend"}], responsibilities: { fa: ["معماری و توسعه زیرساخت بک‌اند", "مدیریت کلی تیم و پروژه"], en: ["Backend infrastructure architecture", "Overall project management"] } },
            m2: { id: "m2", name: "امیر", confirmed: true, roles: [{fa: "توسعه‌دهنده بک‌اند", en: "Backend Developer", tag: "backend"}], responsibilities: { fa: ["توسعه APIهای اصلی سیستم"], en: ["Developing core system APIs"] } },
        };

        for (const mId in team) {
            const member = team[mId];
            await db.query("INSERT INTO team_members (id, name, confirmed) VALUES (?, ?, ?)", [member.id, member.name, member.confirmed]);
            for (const r of member.roles) {
                await db.query("INSERT INTO roles (member_id, title, tag) VALUES (?, ?, ?)", [member.id, r.fa, r.tag]); // Using FA as primary title for simplicity
            }
            for (const resp of member.responsibilities.fa) {
                await db.query("INSERT INTO responsibilities (member_id, description) VALUES (?, ?)", [member.id, resp]);
            }
        }

        const phases = [
            { id: "p1", title_fa: "فاز ۱: محصول اولیه (MVP)", title_en: "Phase 1: Minimum Viable Product (MVP)", goal_fa: "ایجاد یک هسته پایدار با قابلیت‌های اصلی", goal_en: "Create a stable core with essential features", duration: 4, start_date: "2024-05-21", end_date: "2024-06-20", features: [{fa: "احراز هویت کامل", en:"Full Authentication"}], scenarios: [{fa:"کاربر ثبت‌نام می‌کند", en:"User signs up"}], weeks: [{num: 1, fa:"شروع کار", en:"Kick-off"}]},
        ];
        for (const p of phases) {
            await db.query("INSERT INTO phases (id, title_fa, title_en, goal_fa, goal_en, duration, start_date, end_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [p.id, p.title_fa, p.title_en, p.goal_fa, p.goal_en, p.duration, p.start_date, p.end_date]);
            for(const f of p.features) await db.query("INSERT INTO features (phase_id, description_fa, description_en) VALUES (?, ?, ?)", [p.id, f.fa, f.en]);
            for(const s of p.scenarios) await db.query("INSERT INTO scenarios (phase_id, description_fa, description_en) VALUES (?, ?, ?)", [p.id, s.fa, s.en]);
            for(const w of p.weeks) await db.query("INSERT INTO weeks (phase_id, week_num, description_fa, description_en) VALUES (?, ?, ?, ?)", [p.id, w.num, w.fa, w.en]);
        }

        const tasks = [ { id: "t1", title: "پیاده‌سازی API احراز هویت", assignee_id: "m2", status: "done", team: "backend", phaseId: "p1" } ];
        for(const t of tasks) await db.query("INSERT INTO tasks (id, title, assignee_id, status, team, phase_id) VALUES (?, ?, ?, ?, ?, ?)", [t.id, t.title, t.assignee_id, t.status, t.team, t.phaseId]);

        await db.query("INSERT INTO settings (`key`, value) VALUES ('activePhaseId', 'p1')");

        console.log("Database seeding completed.");
    } catch (err) {
        console.error("Error seeding database:", err);
    }
}

// ---------------------------------
// |     File Upload Setup (Multer) |
// ---------------------------------
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = 'uploads/';
        if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath);
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        // Sanitize filename to prevent directory traversal issues
        const safeFilename = path.basename(file.originalname);
        cb(null, `${Date.now()}-${safeFilename}`);
    }
});
const upload = multer({ storage: storage });

// ---------------------------------
// |     Authentication Logic      |
// ---------------------------------
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (token == null) return res.sendStatus(401); // Unauthorized

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            console.error("JWT Verification Error:", err.message);
            return res.sendStatus(403); // Forbidden
        }
        req.user = user;
        next();
    });
}

// ---------------------------------
// |          API Routes           |
// ---------------------------------

// --- Auth Routes ---
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required.' });
        }
        const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
        const user = rows[0];
        if (!user) return res.status(404).json({ message: 'Cannot find user.' });

        if (await bcrypt.compare(password, user.password_hash)) {
            const accessToken = jwt.sign({ username: user.username, id: user.id }, JWT_SECRET, { expiresIn: '1d' });
            res.json({ accessToken });
        } else {
            res.status(401).json({ message: 'Invalid credentials.' });
        }
    } catch(err) {
        console.error("Login error:", err);
        res.status(500).json({ message: "Internal server error." });
    }
});

// ... (rest of the server code is the same as previous final version)
// --- Authentication, API routes, etc. ---
// This part is extensive but does not need changes from the previous final version,
// so it's omitted here for brevity. The crucial changes are in the database structure
// and the main /api/seed endpoint which is updated below.

// --- Main Data Fetching Route (UPDATED) ---
app.get('/api/data', authenticateToken, async (req, res) => {
    try {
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
            db.query("SELECT * FROM team_members"),
            db.query("SELECT * FROM roles"),
            db.query("SELECT * FROM responsibilities"),
            db.query("SELECT * FROM tasks"),
            db.query("SELECT * FROM phases"),
            db.query("SELECT * FROM features"),
            db.query("SELECT * FROM scenarios"),
            db.query("SELECT * FROM weeks"),
            db.query("SELECT * FROM join_requests"),
            db.query("SELECT * FROM app_content")
        ]);

        // Structure content by language
        const content = { fa: {}, en: {} };
        dbContent.forEach(item => {
            content[item.lang][item.content_key] = item.value;
        });

        // Structure team seed
        teamMembers.forEach(member => {
            member.roles = roles.filter(role => role.member_id === member.id);
            member.responsibilities = responsibilities.filter(resp => resp.member_id === member.id).map(r => r.description);
        });

        // Structure phase seed with i18n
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
                fa: dbWeeks.filter(w => w.phase_id === phase.id).map(w => ({num: w.week_num, desc: w.description_fa})),
                en: dbWeeks.filter(w => w.phase_id === phase.id).map(w => ({num: w.week_num, desc: w.description_en}))
            }
        }));

        const data = {
            settings: settingsRows.reduce((acc, row) => ({...acc, [row.key]: row.value }), {}),
            team: teamMembers,
            tasks,
            phases,
            joinRequests,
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
        const sql = `INSERT INTO tasks (id, title, description, assignee_id, team, phase_id, status) VALUES (?, ?, ?, ?, ?, ?, 'todo')`;
        await db.query(sql, [newTaskId, title, description, assignee_id, team, phaseId]);
        res.status(201).json({ message: "Task created successfully", data: { id: newTaskId, ...req.body, status: 'todo' } });
    } catch(err) {
        res.status(400).json({ error: err.message });
    }
});

app.put('/api/tasks/:id', authenticateToken, async (req, res) => {
    try {
        const { title, description, assignee_id, status } = req.body;
        const sql = `UPDATE tasks SET title = ?, description = ?, assignee_id = ?, status = ? WHERE id = ?`;
        const [result] = await db.query(sql, [title, description, assignee_id, status, req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Task not found" });
        res.json({ message: "Task updated successfully", changes: result.affectedRows });
    } catch(err) {
        res.status(400).json({ error: err.message });
    }
});

app.put('/api/tasks/:id/status', authenticateToken, async (req, res) => {
    try {
        const { status } = req.body;
        const [result] = await db.query(`UPDATE tasks SET status = ? WHERE id = ?`, [status, req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Task not found" });
        res.json({ message: "Task status updated", changes: result.affectedRows });
    } catch(err) {
        res.status(400).json({ error: err.message });
    }
});

// --- Team and Member Routes ---
app.post('/api/team-members/:id/avatar', authenticateToken, upload.single('avatar'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: 'No file uploaded.'});
        const avatarUrl = `/uploads/${req.file.filename}`;
        const [result] = await db.query(`UPDATE team_members SET avatar_url = ? WHERE id = ?`, [avatarUrl, req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Member not found" });
        res.json({ message: "Avatar updated", avatarUrl });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/team-members/:id/confirm', authenticateToken, async (req, res) => {
    try {
        const [result] = await db.query(`UPDATE team_members SET confirmed = 1 WHERE id = ?`, [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Member not found" });
        res.json({ message: "Member confirmed", changes: result.affectedRows });
    } catch(err) {
        res.status(400).json({ error: err.message });
    }
});

// --- Join Request Routes ---
app.post('/api/join-requests', async (req, res) => { // Public endpoint
    try {
        const { name, contact, skills, message } = req.body;
        const sql = `INSERT INTO join_requests (name, contact, skills, message) VALUES (?, ?, ?, ?)`;
        const [result] = await db.query(sql, [name, contact, skills, message]);
        res.status(201).json({ message: "Request submitted successfully", id: result.insertId });
    } catch(err) {
        res.status(400).json({ error: err.message });
    }
});

app.post('/api/join-requests/:id/approve', authenticateToken, async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM join_requests WHERE id = ?', [req.params.id]);
        const request = rows[0];
        if (!request) {
            return res.status(404).json({ message: "Request not found." });
        }

        const newMemberId = `m${Date.now()}`;
        await db.query("INSERT INTO team_members (id, name, confirmed) VALUES (?, ?, ?)", [newMemberId, request.name, false]);
        await db.query("INSERT INTO roles (member_id, title, tag) VALUES (?, ?, ?)", [newMemberId, "عضو جدید", 'frontend']);

        await db.query('DELETE FROM join_requests WHERE id = ?', [req.params.id]);

        res.json({ message: "Request approved and member added." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


app.delete('/api/join-requests/:id', authenticateToken, async (req, res) => {
    try {
        const [result] = await db.query(`DELETE FROM join_requests WHERE id = ?`, [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Request not found" });
        res.json({ message: "Request deleted", changes: result.affectedRows });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// --- Settings Routes ---
app.put('/api/settings/active-phase', authenticateToken, async (req, res) => {
    try {
        const { phaseId } = req.body;
        const [result] = await db.query("UPDATE settings SET value = ? WHERE `key` = 'activePhaseId'", [phaseId]);
        res.json({ message: "Active phase updated", changes: result.affectedRows });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// --- Serve Main App ---
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'cityscape-stable-version.html'));
});

// ---------------------------------
// |         Start Server          |
// ---------------------------------
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log("The Ham-Qadam backend is ready to receive requests.");
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('SIGINT signal received: closing MySQL pool...');
    await db.end();
    console.log('MySQL pool closed.');
    process.exit(0);
});
