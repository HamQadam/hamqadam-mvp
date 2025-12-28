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
const JWT_SECRET = 'your-super-secret-key-for-jwt-in-production';
const SALT_ROUNDS = 10;

// MySQL connection configuration
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: 'your_strong_password', // <<<--- IMPORTANT: Use the password you set in the docker command
    database: 'hamqadam_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// ---------------------------------
// |        Middleware Setup       |
// ---------------------------------
app.use(cors());
app.use(express.json());
// Serve static files from the project root (for cityscape-stable-version.html)
app.use(express.static(path.join(__dirname)));
// Serve uploaded files from the /uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// ---------------------------------
// |     Database Initialization   |
// ---------------------------------
const db = mysql.createPool(dbConfig);

// Self-invoking async function to initialize the database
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
        process.exit(1); // Exit the process if DB connection fails
    }
})();


async function createTables() {
    const createStatements = [
        `CREATE TABLE IF NOT EXISTS users (
                                              id INT PRIMARY KEY AUTO_INCREMENT,
                                              username VARCHAR(255) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL
            )`,
        `CREATE TABLE IF NOT EXISTS team_members (
                                                     id VARCHAR(255) PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            avatar_url VARCHAR(255),
            confirmed BOOLEAN NOT NULL DEFAULT false
            )`,
        `CREATE TABLE IF NOT EXISTS roles (
                                              id INT PRIMARY KEY AUTO_INCREMENT,
                                              member_id VARCHAR(255),
            title VARCHAR(255),
            tag VARCHAR(255),
            FOREIGN KEY(member_id) REFERENCES team_members(id) ON DELETE CASCADE
            )`,
        `CREATE TABLE IF NOT EXISTS responsibilities (
                                                         id INT PRIMARY KEY AUTO_INCREMENT,
                                                         member_id VARCHAR(255),
            description TEXT,
            FOREIGN KEY(member_id) REFERENCES team_members(id) ON DELETE CASCADE
            )`,
        `CREATE TABLE IF NOT EXISTS phases (
                                               id VARCHAR(255) PRIMARY KEY,
            title VARCHAR(255),
            goal TEXT,
            duration INT,
            start_date DATE,
            end_date DATE
            )`,
        `CREATE TABLE IF NOT EXISTS features (
                                                 id INT PRIMARY KEY AUTO_INCREMENT,
                                                 phase_id VARCHAR(255),
            description TEXT,
            FOREIGN KEY(phase_id) REFERENCES phases(id) ON DELETE CASCADE
            )`,
        `CREATE TABLE IF NOT EXISTS tasks (
                                              id VARCHAR(255) PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            description TEXT,
            status VARCHAR(50) NOT NULL DEFAULT 'todo',
            team VARCHAR(50),
            phase_id VARCHAR(255),
            assignee_id VARCHAR(255),
            FOREIGN KEY(phase_id) REFERENCES phases(id),
            FOREIGN KEY(assignee_id) REFERENCES team_members(id)
            )`,
        `CREATE TABLE IF NOT EXISTS join_requests (
                                                      id INT PRIMARY KEY AUTO_INCREMENT,
                                                      name VARCHAR(255) NOT NULL,
            contact VARCHAR(255),
            skills TEXT,
            message TEXT
            )`,
        // Use backticks for reserved keywords like 'key'
        `CREATE TABLE IF NOT EXISTS settings (
                                                 \`key\` VARCHAR(255) PRIMARY KEY,
            value TEXT
            )`
    ];

    try {
        for (const statement of createStatements) {
            await db.query(statement);
        }
        console.log("Tables are ready or already exist.");
    } catch (err) {
        console.error("Error creating tables:", err.message);
        throw err; // Propagate error to stop initialization
    }
}

async function seedDatabase() {
    try {
        const [rows] = await db.query("SELECT COUNT(*) as count FROM team_members");
        if (rows[0].count > 0) {
            return console.log("Database already seeded.");
        }

        console.log("Seeding database with initial seed...");

        // Seed User
        const hashedPassword = await bcrypt.hash('1234', SALT_ROUNDS);
        await db.query(`INSERT INTO users (username, password_hash) VALUES (?, ?)`, ['demo', hashedPassword]);

        // Seed Team Members, Roles, Responsibilities from original HTML seed
        const team = {
            m1: { id: "m1", name: "مهدی", confirmed: true, roles: [{title: "رهبر تیم", tag: "lead"}, {title: "توسعه‌دهنده بک‌اند", tag: "backend"}], responsibilities: ["معماری و توسعه زیرساخت بک‌اند", "مدیریت کلی تیم و پروژه", "تصمیم‌گیری‌های فنی نهایی", "هماهنگی بین تیم‌ها"] },
            m2: { id: "m2", name: "امیر", confirmed: true, roles: [{title: "توسعه‌دهنده بک‌اند", tag: "backend"}], responsibilities: ["توسعه APIهای اصلی سیستم", "مدیریت و طراحی دیتابیس", "اطمینان از پایداری و امنیت سرویس‌ها"] },
            m3: { id: "m3", name: "محمدرضا", confirmed: false, roles: [{title: "رهبر فرانت‌اند", tag: "lead"}, {title: "توسعه‌دهنده فرانت‌اند", tag: "frontend"}], responsibilities: ["رهبری تیم فرانت‌اند", "معماری کامپوننت‌های React", "اتصال به APIهای بک‌اند", "بازبینی کد اعضای تیم فرانت"] },
            m4: { id: "m4", name: "ایمان", confirmed: true, roles: [{title: "طراح UI/UX", tag: "design"}, {title: "توسعه‌دهنده فرانت‌اند", tag: "frontend"}], responsibilities: ["طراحی رابط کاربری (UI) و تجربه کاربری (UX)", "پیاده‌سازی طرح‌ها در Figma", "توسعه کامپوننت‌های وب با Next.js"] },
            m5: { id: "m5", name: "علی", confirmed: false, roles: [{title: "رهبر تیم ربات", tag: "lead"}, {title: "توسعه‌دهنده ربات", tag: "bot"}], responsibilities: ["رهبری تیم توسعه ربات", "طراحی معماری ربات تلگرام", "تعریف و مدیریت دستورات اصلی ربات (SVO)"] },
            m6: { id: "m6", name: "محمد", confirmed: false, roles: [{title: "توسعه‌دهنده ربات", tag: "bot"}], responsibilities: ["پیاده‌سازی دستورات و فیچرهای ربات", "کار با کتابخانه python-telegram-bot", "دیباگ و تست عملکرد ربات"] },
        };

        for (const mId in team) {
            const member = team[mId];
            await db.query("INSERT INTO team_members (id, name, confirmed) VALUES (?, ?, ?)", [member.id, member.name, member.confirmed]);
            for (const r of member.roles) {
                await db.query("INSERT INTO roles (member_id, title, tag) VALUES (?, ?, ?)", [member.id, r.title, r.tag]);
            }
            for (const resp of member.responsibilities) {
                await db.query("INSERT INTO responsibilities (member_id, description) VALUES (?, ?)", [member.id, resp]);
            }
        }

        // Seed Phases and Features
        const phases = {
            p1: { id: "p1", title: "فاز ۱: محصول اولیه (MVP)", goal: "ایجاد یک هسته پایدار با قابلیت‌های اصلی برای جذب کاربران اولیه و تست مفروضات.", duration: 4, startDate: "2024-05-21", endDate: "2024-06-20", features: ["احراز هویت کامل", "مدیریت پروفایل کاربری", "ایجاد و مدیریت تیم", "ساخت و انتشار پست"], scenarios: ["کاربر از طریق ربات تلگرام ثبت‌نام می‌کند.", "کاربر یک تیم جدید می‌سازد و دوستش را دعوت می‌کند."] },
            p2: { id: "p2", title: "فاز ۲: ویژگی‌های تعاملی", goal: "افزایش تعاملات درون‌برنامه‌ای و تکمیل ابزارهای همکاری.", duration: 3, startDate: "2024-06-21", endDate: "2024-07-11", features: ["سیستم کامنت و نوتیفیکیشن", "مدیریت پروژه و تسک", "سیستم روتین‌ها"], scenarios: ["یک عضو برای پستی کامنت می‌گذارد.", "مدیر پروژه برای اعضا تسک تعریف می‌کند."] },
            p3: { id: "p3", title: "فاز ۳: جامعه‌سازی", goal: "تبدیل پلتفرم به یک اکوسیستم پویا و جذب کاربران بیشتر.", duration: 2, startDate: "2024-07-12", endDate: "2024-07-26", features: ["جستجوی پیشرفته", "گیمیفیکیشن و پروفایل عمومی", "داشبوردهای تحلیلی"], scenarios: ["یک کاربر بر اساس مهارت، کاربران دیگر را جستجو می‌کند.", "یک سیستم امتیازدهی برای تشویق اعضا فعال پیاده‌سازی می‌شود."] }
        };
        for (const pId in phases) {
            const phase = phases[pId];
            await db.query("INSERT INTO phases (id, title, goal, duration, start_date, end_date) VALUES (?, ?, ?, ?, ?, ?)", [phase.id, phase.title, phase.goal, phase.duration, phase.startDate, phase.endDate]);
            for (const feature of phase.features) {
                await db.query("INSERT INTO features (phase_id, description) VALUES (?, ?)", [phase.id, feature]);
            }
        }

        // Seed Tasks
        const tasks = [
            { id: "t1", title: "پیاده‌سازی API احراز هویت", description: "endpointهای لازم برای ثبت‌نام و ورود کاربران با JWT.", assignee_id: "m2", status: "done", team: "backend", phaseId: "p1" },
            { id: "t2", title: "طراحی UI Kit در Figma", description: "ایجاد کتابخانه کامپوننت‌ها، رنگ‌ها و تایپوگرافی پروژه.", assignee_id: "m4", status: "done", team: "design", phaseId: "p1" },
            { id: "t3", title: "پیاده‌سازی صفحات ورود", description: "ساخت کامپوننت‌های React برای فرم‌های ورود و ثبت‌نام.", assignee_id: "m3", status: "doing", team: "frontend", phaseId: "p1" },
            { id: "t4", title: "دستور /start در ربات", description: "پیاده‌سازی منطق خوش‌آمدگویی و راهنمایی اولیه کاربر.", assignee_id: "m5", status: "doing", team: "bot", phaseId: "p1" },
            { id: "t5", title: "CRUD API برای تیم", description: "توسعه APIهای ساخت، خواندن، آپدیت و حذف تیم‌ها.", assignee_id: "m2", status: "todo", team: "backend", phaseId: "p1" },
            { id: "t6", title: "دستور hq create team در ربات", description: "امکان ساخت تیم جدید از طریق کامند در ربات تلگرام.", assignee_id: "m6", status: "todo", team: "bot", phaseId: "p1" }
        ];
        for(const task of tasks){
            await db.query("INSERT INTO tasks (id, title, description, assignee_id, status, team, phase_id) VALUES (?, ?, ?, ?, ?, ?, ?)", [task.id, task.title, task.description, task.assignee_id, task.status, task.team, task.phaseId]);
        }

        // Seed Settings
        await db.query("INSERT INTO settings (`key`, value) VALUES ('activePhaseId', 'p1')");

        // Seed an initial join request
        await db.query("INSERT INTO join_requests (name, contact, skills, message) VALUES (?, ?, ?, ?)", ["سارا", "sara@example.com", "React, TypeScript", "علاقه زیادی به همکاری در بخش فرانت‌اند دارم."]);

        console.log("Database seeding completed successfully.");
    } catch (err) {
        console.error("Error seeding database:", err.message);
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

// --- Main Data Fetching Route ---
app.get('/api/data', authenticateToken, async (req, res) => {
    try {
        const [
            [settingsRows],
            [teamMembers],
            [roles],
            [responsibilities],
            [tasks],
            [phases],
            [features],
            [joinRequests]
        ] = await Promise.all([
            db.query("SELECT * FROM settings"),
            db.query("SELECT * FROM team_members"),
            db.query("SELECT * FROM roles"),
            db.query("SELECT * FROM responsibilities"),
            db.query("SELECT * FROM tasks"),
            db.query("SELECT * FROM phases"),
            db.query("SELECT * FROM features"),
            db.query("SELECT * FROM join_requests"),
        ]);

        teamMembers.forEach(member => {
            member.roles = roles.filter(role => role.member_id === member.id);
            member.responsibilities = responsibilities.filter(resp => resp.member_id === member.id).map(r => r.description);
        });

        phases.forEach(phase => {
            phase.features = features.filter(f => f.phase_id === phase.id).map(f => f.description);
            // NOTE: Scenarios and weekly schedules are from the original seed and static.
            // They could be moved to the DB if needed.
            const staticData = {
                p1: { scenarios: ["کاربر از طریق ربات تلگرام ثبت‌نام می‌کند.", "کاربر یک تیم جدید می‌سازد و دوستش را دعوت می‌کند."], weeks: [{num: 1, desc: "شروع کار و تنظیم ابزارها، پیاده‌سازی احراز هویت."}, {num: 2, desc: "توسعه APIهای مربوط به تیم و پروفایل کاربری."}, {num: 3, desc: "طراحی UI Kit نهایی و پیاده‌سازی صفحات اصلی وب."}, {num: 4, desc: "پیاده‌سازی دستورات اصلی ربات و تست یکپارچگی اولیه."}] },
                p2: { scenarios: ["یک عضو برای پستی کامنت می‌گذارد.", "مدیر پروژه برای اعضا تسک تعریف می‌کند."], weeks: [{num: 5, desc: "توسعه و پیاده‌سازی کامل سیستم کامنت‌گذاری."}, {num: 6, desc: "ایجاد زیرساخت مدیریت پروژه و تسک‌ها در بک‌اند."}, {num: 7, desc: "طراحی و پیاده‌سازی سیستم روتین‌ها و نوتیفیکیشن‌ها."}] },
                p3: { scenarios: ["یک کاربر بر اساس مهارت، کاربران دیگر را جستجو می‌کند.", "یک سیستم امتیازدهی برای تشویق اعضا فعال پیاده‌سازی می‌شود."], weeks: [{num: 8, desc: "پیاده‌سازی قابلیت جستجوی پیشرفته برای کاربران و محتوا."}, {num: 9, desc: "توسعه سیستم گیمیفیکیشن و داشبوردهای تحلیلی برای کاربران."}] }
            };
            phase.scenarios = staticData[phase.id]?.scenarios || [];
            phase.weeks = staticData[phase.id]?.weeks || [];
        });

        const data = {
            settings: settingsRows.reduce((acc, row) => ({...acc, [row.key]: row.value }), {}),
            team: teamMembers,
            tasks,
            phases,
            joinRequests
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
