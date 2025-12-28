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
// --- ADDED: For sanitizing HTML content to prevent XSS ---
const createDOMPurify = require('dompurify');
const {JSDOM} = require('jsdom');
const window = new JSDOM('').window;
const DOMPurify = createDOMPurify(window);


const app = express();
const PORT = 3003;
const JWT_SECRET = 'your-super-secret-key-for-jwt-in-production-v2';
const SALT_ROUNDS = 10;

// MySQL connection configuration
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: 'your_strong_password', // <<<--- IMPORTANT: Use the password you set for your MySQL instance
    database: 'cityscape_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4'
};

// ---------------------------------
// |        Middleware Setup       |
// ---------------------------------
app.use(cors());
app.use(express.json({limit: '5mb'})); // Increased limit for CMS content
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
    const createStatements = [
        `CREATE TABLE IF NOT EXISTS users (
            id INT PRIMARY KEY AUTO_INCREMENT,
            username VARCHAR (255) UNIQUE NOT NULL,
            password_hash VARCHAR (255) NOT NULL,
            role VARCHAR (50) NOT NULL DEFAULT 'member')`,

        `CREATE TABLE IF NOT EXISTS app_content (
            id INT PRIMARY KEY AUTO_INCREMENT,
            content_key VARCHAR (255) NOT NULL,
            lang VARCHAR (5) NOT NULL,
            value TEXT,
            UNIQUE KEY unique_key_lang (content_key, lang))`,

        // --- FIXED: Added user_id to link team members to users table for reliable authorization.
        `CREATE TABLE IF NOT EXISTS team_members (
            id VARCHAR (255) PRIMARY KEY,
            name VARCHAR (255) NOT NULL,
            user_id INT UNIQUE,
            avatar_url VARCHAR (255),
            confirmed BOOLEAN NOT NULL DEFAULT false,
            FOREIGN KEY (user_id) REFERENCES users ( id ) ON DELETE SET NULL)`,

        `CREATE TABLE IF NOT EXISTS roles (
            id INT PRIMARY KEY AUTO_INCREMENT,
            member_id VARCHAR ( 255 ),
            title VARCHAR ( 255 ),
            tag VARCHAR ( 255 ),
            FOREIGN KEY ( member_id ) REFERENCES team_members ( id ) ON DELETE CASCADE)`,

        `CREATE TABLE IF NOT EXISTS responsibilities (
            id INT PRIMARY KEY AUTO_INCREMENT,
            member_id VARCHAR ( 255 ),
            lang VARCHAR ( 5 ),
            description TEXT,
            FOREIGN KEY ( member_id ) REFERENCES team_members ( id ) ON DELETE CASCADE)`,

        `CREATE TABLE IF NOT EXISTS phases (
            id VARCHAR ( 255 ) PRIMARY KEY,
            title_fa TEXT,
            title_en TEXT,
            goal_fa TEXT,
            goal_en TEXT,
            duration INT,
            start_date DATE,
            end_date DATE)`,

        `CREATE TABLE IF NOT EXISTS features (
            id INT PRIMARY KEY AUTO_INCREMENT,
            phase_id VARCHAR ( 255 ),
            description_fa TEXT,
            description_en TEXT,
            FOREIGN KEY ( phase_id ) REFERENCES phases ( id ) ON DELETE CASCADE)`,

        `CREATE TABLE IF NOT EXISTS scenarios (
            id INT PRIMARY KEY AUTO_INCREMENT,
            phase_id VARCHAR ( 255 ),
            description_fa TEXT,
            description_en TEXT,
            FOREIGN KEY ( phase_id ) REFERENCES phases ( id ) ON DELETE CASCADE)`,

        `CREATE TABLE IF NOT EXISTS weeks (
            id INT PRIMARY KEY AUTO_INCREMENT,
            phase_id VARCHAR ( 255 ),
            week_num INT,
            description_fa TEXT,
            description_en TEXT,
            FOREIGN KEY ( phase_id ) REFERENCES phases ( id ) ON DELETE CASCADE)`,

        // --- FIXED: Added creator_id to tasks table for better authorization ---
        `CREATE TABLE IF NOT EXISTS tasks (
            id VARCHAR ( 255 ) PRIMARY KEY,
            title TEXT,
            description TEXT,
            status VARCHAR ( 50 ) NOT NULL DEFAULT 'todo',
            team VARCHAR ( 50 ),
            phase_id VARCHAR ( 255 ),
            assignee_id VARCHAR ( 255 ),
            creator_id INT,
            FOREIGN KEY ( phase_id ) REFERENCES phases ( id ),
            FOREIGN KEY ( assignee_id ) REFERENCES team_members ( id ) ON DELETE SET NULL,
            FOREIGN KEY ( creator_id ) REFERENCES users ( id ) ON DELETE SET NULL)`,

        `CREATE TABLE IF NOT EXISTS join_requests (
            id INT PRIMARY KEY AUTO_INCREMENT,
            name VARCHAR ( 255 ) NOT NULL,
            contact VARCHAR ( 255 ),
            skills TEXT,
            message TEXT)`,

        `CREATE TABLE IF NOT EXISTS settings (
            \`key\` VARCHAR ( 255 ) PRIMARY KEY,
            value TEXT)`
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

    console.log("Seeding database with initial seed...");

    try {
        // --- 1. Seed App Content ---
        const content = {
            appName: {fa: "نمای‌شهر", en: "cityscape"},
            appDescription: {fa: "زیرساخت یکپارچه ابری", en: "Unified Cloud Infrastructure"},
            proposal_vision_title: {fa: "چشم‌انداز (Vision)", en: "Vision"},
            proposal_vision_text: {
                fa: "هم‌قدم، بستری برای پرورش همکاری، تسهیل شکل‌گیری و پیشرفت کار تیمی، و فراهم آوردن محیطی برای ارائه، کشف و توسعه ایده‌ها، پروژه‌ها و محصولات است.",
                en: "Cityscape is a platform for fostering collaboration, facilitating team formation and progress, and providing an environment for presenting, discovering, and developing ideas, projects, and products."
            },
            proposal_mission_title: {fa: "ماموریت (Mission)", en: "Mission"},
            proposal_mission_text: {
                fa: "هدف اصلی، ساخت یک پلتفرم آنلاین است که در آن افراد بتوانند تیم تشکیل دهند، پروژه‌ها را آغاز و مدیریت کنند، دانش خود را به اشتراک بگذارند و مسیر یادگیری و حرفه‌ای خود را پیش ببرند.",
                en: "The main goal is to build an online platform where individuals can form teams, initiate and manage projects, share their knowledge, and advance their learning and professional careers."
            },
            proposal_goals_title: {fa: "اهداف (Goals)", en: "Goals"},
            proposal_goals_text: {
                fa: "هدف اصلی، ساخت یک پلتفرم آنلاین است که در آن افراد بتوانند تیم تشکیل دهند، پروژه‌ها را آغاز و مدیریت کنند، دانش خود را به اشتراک بگذارند و مسیر یادگیری و حرفه‌ای خود را پیش ببرند.",
                en: "The main goal is to build an online platform where individuals can form teams, initiate and manage projects, share their knowledge, and advance their learning and professional careers."
            },
            proposal_features_title: {fa: "ویژگی‌ها (Features)", en: "Features"},
            proposal_features_text: {
                fa: "هدف اصلی، ساخت یک پلتفرم آنلاین است که در آن افراد بتوانند تیم تشکیل دهند، پروژه‌ها را آغاز و مدیریت کنند، دانش خود را به اشتراک بگذارند و مسیر یادگیری و حرفه‌ای خود را پیش ببرند.",
                en: "The main goal is to build an online platform where individuals can form teams, initiate and manage projects, share their knowledge, and advance their learning and professional careers."
            },
            docs_arch_p1: {
                fa: "<p>سیستم هم‌قدم از یک معماری سه لایه سرویس‌گرا بهره می‌برد. تمام منطق‌ها در <strong>هسته مرکزی (Backend)</strong> متمرکز شده و کلاینت‌ها (<strong>وب</strong> و <strong>ربات</strong>) صرفاً مصرف‌کننده و ارائه‌دهنده این منطق‌ها هستند. این معماری انعطاف‌پذیری و توسعه‌پذیری بالایی را فراهم می‌کند.</p>",
                en: "<p>The cityscape system utilizes a three-tier service-oriented architecture. All logic is centralized in the <strong>Core Backend</strong>, and clients (<strong>Web</strong> and <strong>Bot</strong>) are merely consumers and presenters of this logic. This architecture provides high flexibility and scalability.</p>"
            },
            docs_entities: {
                fa: `<ul><li><strong>User:</strong> کاربر سیستم که می‌تواند عضو تیم‌ها باشد، تسک دریافت کند و در بحث‌ها شرکت نماید.</li><li><strong>Team:</strong> گروهی از کاربران که برای یک هدف مشترک کار می‌کنند و دارای نقش‌های مختلف هستند.</li><li><strong>Phase:</strong> یک فاز اصلی از پروژه با اهداف، دستاوردها و زمان‌بندی مشخص.</li><li><strong>Task:</strong> یک کار یا وظیفه مشخص در یک فاز که به فردی تخصیص داده شده و دارای وضعیت است.</li></ul>`,
                en: `<ul><li><strong>User:</strong> A system user who can be a member of teams, receive tasks, and participate in discussions.</li><li><strong>Team:</strong> A group of users working towards a common goal, holding different roles.</li><li><strong>Phase:</strong> A major phase of the project with specific goals, deliverables, and timelines.</li><li><strong>Task:</strong> A specific task or duty within a phase, assigned to an individual, and has a status.</li></ul>`
            },
            docs_user_story_list: {
                fa: `<ol><li>سارا (توسعه‌دهنده فرانت‌اند) از طریق صفحه ورود وارد پلتفرم می‌شود.</li><li>او ابتدا از بخش «پروپوزال محصول» دیدن می‌کند تا با اهداف کلی پروژه آشنا شود.</li><li>سپس به بخش «تیم» رفته، با اعضا و نقش‌هایشان آشنا می‌شود.</li><li>او در «تایم‌لاین» نگاهی به نقشه راه کلی و جزئیات فاز فعال می‌اندازد.</li><li>در نهایت وارد «بورد تسک‌ها» شده و تسک مربوط به طراحی صفحه اصلی را از ستون 'برای انجام' به ستون 'در حال انجام' منتقل می‌کند.</li></ol>`,
                en: `<ol><li>Sarah (a frontend developer) logs into the platform via the login page.</li><li>She first visits the 'Product Proposal' section to understand the project's overall goals.</li><li>Next, she goes to the 'Team' section to get acquainted with members and their roles.</li><li>In the 'Timeline', she reviews the overall roadmap and the details of the active phase.</li><li>Finally, she enters the 'Task Board' and moves the task related to designing the homepage from the 'To Do' column to the 'In Progress' column.</li></ol>`
            },
        };
        const contentInsert = "INSERT INTO app_content (content_key, lang, value) VALUES ?";
        const contentValues = [];
        for (const key in content) {
            contentValues.push([key, 'fa', content[key].fa]);
            contentValues.push([key, 'en', content[key].en]);
        }
        await db.query(contentInsert, [contentValues]);

        // --- 2. Seed Users (and get their IDs for linking) ---
        const hashedPassword = await bcrypt.hash('1234', SALT_ROUNDS);
        const [adminUserResult] = await db.query(`INSERT INTO users (username, password_hash, role)
                                                  VALUES (?, ?, ?)`, ['cityscape', hashedPassword, 'admin']);
        const adminUserId = adminUserResult.insertId;

        const memberPassword = await bcrypt.hash('userpass', SALT_ROUNDS);
        const [saraUserResult] = await db.query(`INSERT INTO users (username, password_hash, role)
                                                 VALUES (?, ?, ?)`, ['sara', memberPassword, 'member']);
        const saraUserId = saraUserResult.insertId;

        // --- 3. Seed Team Members ---
        const team = [
            {
                id: "m1",
                name: "مهدی",
                user_id: adminUserId,
                confirmed: true,
                avatar: null,
                roles: [{title: "لیدر تیم", tag: "lead"}, {title: "توسعه‌دهنده بک‌اند", tag: "backend"}],
                responsibilities: {
                    fa: ["معماری و توسعه زیرساخت بک‌اند", "مدیریت کلی تیم و پروژه", "نظارت بر تحویل فازها"],
                    en: ["Backend infrastructure architecture & development", "Overall project & team management", "Overseeing phase delivery"]
                }
            },
            {
                id: "m2",
                name: "امیر",
                user_id: null,
                confirmed: true,
                avatar: null,
                roles: [{title: "توسعه‌دهنده بک‌اند", tag: "backend"}],
                responsibilities: {
                    fa: ["توسعه APIهای اصلی سیستم", "مدیریت دیتابیس"],
                    en: ["Developing core system APIs", "Database management"]
                }
            },
            {
                id: "m3",
                name: "سارا",
                user_id: saraUserId,
                confirmed: true,
                avatar: null,
                roles: [{title: "توسعه‌دهنده فرانت‌اند", tag: "frontend"}],
                responsibilities: {
                    fa: ["پیاده‌سازی رابط کاربری وب", "اطمینان از تجربه کاربری مناسب"],
                    en: ["Implementing the web user interface", "Ensuring a good user experience"]
                }
            },
            {
                id: "m4",
                name: "زهرا",
                user_id: null,
                confirmed: false,
                avatar: null,
                roles: [{title: "طراح UI/UX", tag: "design"}],
                responsibilities: {
                    fa: ["طراحی وایرفریم‌ها و ماکاپ‌ها", "ایجاد راهنمای استایل بصری"],
                    en: ["Designing wireframes and mockups", "Creating the visual style guide"]
                }
            },
            {
                id: "m5",
                name: "سینا",
                user_id: null,
                confirmed: true,
                avatar: null,
                roles: [{title: "توسعه‌دهنده ربات", tag: "bot"}],
                responsibilities: {
                    fa: ["توسعه و نگهداری ربات تلگرام", "اتصال ربات به APIهای بک‌اند"],
                    en: ["Developing and maintaining the Telegram bot", "Connecting the bot to backend APIs"]
                }
            }
        ];

        for (const member of team) {
            await db.query("INSERT INTO team_members (id, name, user_id, confirmed, avatar_url) VALUES (?, ?, ?, ?, ?)", [member.id, member.name, member.user_id, member.confirmed, member.avatar]);
            for (const r of member.roles) {
                await db.query("INSERT INTO roles (member_id, title, tag) VALUES (?, ?, ?)", [member.id, r.title, r.tag]);
            }
            for (const resp of member.responsibilities.fa) {
                await db.query("INSERT INTO responsibilities (member_id, lang, description) VALUES (?, ?, ?)", [member.id, 'fa', resp]);
            }
            for (const resp of member.responsibilities.en) {
                await db.query("INSERT INTO responsibilities (member_id, lang, description) VALUES (?, ?, ?)", [member.id, 'en', resp]);
            }
        }

        // --- 4. Seed Phases ---
        const phases = [
            {
                id: "p1",
                title_fa: "فاز ۱: محصول اولیه (MVP)",
                title_en: "Phase 1: Minimum Viable Product (MVP)",
                goal_fa: "ایجاد یک هسته پایدار با قابلیت‌های اصلی مانند مدیریت تسک، تیم و احراز هویت.",
                goal_en: "Create a stable core with essential features like task management, team, and authentication.",
                duration: 4,
                start_date: "2025-05-21",
                end_date: "2025-06-20",
                features: {
                    fa: ["احراز هویت کامل کاربران", "ساختار اولیه تیم و نقش‌ها", "بورد تسک‌ها با قابلیت درگ-دراپ"],
                    en: ["Full User Authentication", "Basic Team & Role Structure", "Task Board with Drag-n-Drop"]
                },
                scenarios: {
                    fa: ["کاربر با اکانت دمو وارد می‌شود", "کاربر تسکی را از 'todo' به 'doing' منتقل می‌کند"],
                    en: ["User logs in with demo account", "User moves a task from 'todo' to 'doing'"]
                },
                weeks: {
                    fa: [{num: 1, desc: "راه‌اندازی پروژه و زیرساخت"}, {
                        num: 2,
                        desc: "توسعه ماژول احراز هویت"
                    }, {num: 3, desc: "پیاده‌سازی بورد تسک‌ها"}, {num: 4, desc: "تست و آماده‌سازی نسخه اولیه"}],
                    en: [{num: 1, desc: "Project and infra setup"}, {num: 2, desc: "Auth module development"}, {
                        num: 3,
                        desc: "Task board implementation"
                    }, {num: 4, desc: "Testing and MVP prep"}]
                }
            },
            {
                id: "p2",
                title_fa: "فاز ۲: قابلیت‌های همکاری",
                title_en: "Phase 2: Collaboration Features",
                goal_fa: "افزودن ابزارهای ارتباطی و همکاری بین اعضای تیم.",
                goal_en: "Add communication and collaboration tools for team members.",
                duration: 6,
                start_date: "2025-06-21",
                end_date: "2025-08-01",
                features: {
                    fa: ["سیستم کامنت‌گذاری روی تسک‌ها", "بخش مستندات پروژه"],
                    en: ["Commenting system on tasks", "Project documentation section"]
                },
                scenarios: {
                    fa: ["کاربر روی یک تسک کامنت می‌گذارد", "ادمین مستندات پروژه را ویرایش می‌کند"],
                    en: ["User comments on a task", "Admin edits project documentation"]
                },
                weeks: {
                    fa: [{num: 1, desc: "طراحی مدل داده کامنت"}, {num: 2, desc: "توسعه API کامنت"}, {
                        num: 3,
                        desc: "پیاده‌سازی UI کامنت"
                    }, {num: 4, desc: "شروع بخش مستندات"}, {num: 5, desc: "توسعه ویرایشگر متن"}, {
                        num: 6,
                        desc: "تست نهایی فاز ۲"
                    }],
                    en: [{num: 1, desc: "Comment seed model design"}, {num: 2, desc: "Comment API dev"}, {
                        num: 3,
                        desc: "Comment UI implementation"
                    }, {num: 4, desc: "Docs section kickoff"}, {num: 5, desc: "Text editor development"}, {
                        num: 6,
                        desc: "Phase 2 final testing"
                    }]
                }
            },
        ];
        for (const p of phases) {
            await db.query("INSERT INTO phases (id, title_fa, title_en, goal_fa, goal_en, duration, start_date, end_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [p.id, p.title_fa, p.title_en, p.goal_fa, p.goal_en, p.duration, p.start_date, p.end_date]);
            for (const f of p.features.fa) await db.query("INSERT INTO features (phase_id, description_fa) VALUES (?, ?)", [p.id, f]);
            for (const f of p.features.en) await db.query("INSERT INTO features (phase_id, description_en) VALUES (?, ?)", [p.id, f]);
            for (const s of p.scenarios.fa) await db.query("INSERT INTO scenarios (phase_id, description_fa) VALUES (?, ?)", [p.id, s]);
            for (const s of p.scenarios.en) await db.query("INSERT INTO scenarios (phase_id, description_en) VALUES (?, ?)", [p.id, s]);
            for (const w of p.weeks.fa) await db.query("INSERT INTO weeks (phase_id, week_num, description_fa) VALUES (?, ?, ?)", [p.id, w.num, w.desc]);
            for (const w of p.weeks.en) await db.query("INSERT INTO weeks (phase_id, week_num, description_en) VALUES (?, ?, ?)", [p.id, w.num, w.desc]);
        }

        // --- 5. Seed Tasks ---
        const tasks = [
            {
                id: "t1",
                title: "پیاده‌سازی API احراز هویت",
                assignee_id: "m2",
                status: "done",
                team: "backend",
                phaseId: "p1",
                description: "JWT based authentication",
                creator_id: adminUserId
            },
            {
                id: "t2",
                title: "طراحی UI صفحه لاگین",
                assignee_id: "m4",
                status: "done",
                team: "design",
                phaseId: "p1",
                description: "Figma design for login page",
                creator_id: adminUserId
            },
            {
                id: "t3",
                title: "پیاده‌سازی کامپوننت بورد",
                assignee_id: "m3",
                status: "doing",
                team: "frontend",
                phaseId: "p1",
                description: "Create Vue/React component for Kanban board",
                creator_id: adminUserId
            },
            {
                id: "t4",
                title: "ایجاد End-point تسک‌ها",
                assignee_id: "m1",
                status: "doing",
                team: "backend",
                phaseId: "p1",
                description: "CRUD APIs for tasks",
                creator_id: adminUserId
            },
            {
                id: "t5",
                title: "طراحی ساختار ربات تلگرام",
                assignee_id: "m5",
                status: "todo",
                team: "bot",
                phaseId: "p1",
                description: "Define bot commands and flow",
                creator_id: adminUserId
            },
            {
                id: "t6",
                title: "نوشتن مستندات اولیه API",
                assignee_id: "m2",
                status: "todo",
                team: "backend",
                phaseId: "p1",
                description: "Use Swagger/Postman for docs",
                creator_id: saraUserId
            }
        ];
        for (const t of tasks) await db.query("INSERT INTO tasks (id, title, assignee_id, status, team, phase_id, description, creator_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [t.id, t.title, t.assignee_id, t.status, t.team, t.phaseId, t.description, t.creator_id]);

        // --- 6. Seed Settings ---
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
        const safeFilename = path.basename(file.originalname);
        cb(null, `${Date.now()}-${safeFilename}`);
    }
});
const upload = multer({storage: storage});

// ---------------------------------
// |     Authentication Logic      |
// ---------------------------------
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
            req.user = {...user, role: rows[0].role, db_id: rows[0].id};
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
        res.status(403).json({message: "Forbidden: Admins only"});
    }
}

// ---------------------------------
// |          API Routes           |
// ---------------------------------

// --- Public Route (for login page) ---
app.get('/api/public-data', async (req, res) => {
    try {
        const [dbContent] = await db.query("SELECT * FROM app_content WHERE content_key IN ('appName', 'appDescription')");
        const content = {fa: {}, en: {}};
        dbContent.forEach(item => {
            content[item.lang][item.content_key] = item.value;
        });
        res.json({content});
    } catch (err) {
        console.error("Error fetching public seed:", err);
        res.status(500).json({error: "Failed to fetch public seed."});
    }
});


// --- Auth Routes ---
app.post('/api/login', async (req, res) => {
    try {
        const {username, password} = req.body;
        if (!username || !password) {
            return res.status(400).json({message: 'Username and password are required.'});
        }
        const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
        const user = rows[0];
        if (!user) return res.status(401).json({message: 'Invalid credentials.'});

        if (await bcrypt.compare(password, user.password_hash)) {
            const accessToken = jwt.sign({username: user.username}, JWT_SECRET, {expiresIn: '1d'});
            res.json({accessToken});
        } else {
            res.status(401).json({message: 'Invalid credentials.'});
        }
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({message: "Internal server error."});
    }
});

// --- Main Data Fetching Route (Authenticated) ---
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
            db.query(`SELECT member_id, description
                      FROM responsibilities
                      WHERE lang = ?`, [lang]),
            db.query("SELECT * FROM tasks"),
            db.query("SELECT * FROM phases ORDER BY start_date ASC"),
            db.query("SELECT * FROM features"),
            db.query("SELECT * FROM scenarios"),
            db.query("SELECT * FROM weeks"),
            db.query("SELECT * FROM join_requests"),
            db.query("SELECT * FROM app_content")
        ]);

        const content = {fa: {}, en: {}};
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
                fa: dbWeeks.filter(w => w.phase_id === phase.id).sort((a, b) => a.week_num - b.week_num).map(w => ({
                    num: w.week_num,
                    desc: w.description_fa
                })),
                en: dbWeeks.filter(w => w.phase_id === phase.id).sort((a, b) => a.week_num - b.week_num).map(w => ({
                    num: w.week_num,
                    desc: w.description_en
                }))
            }
        }));

        const data = {
            user: {username: req.user.username, id: req.user.db_id, role: req.user.role},
            settings: settingsRows.reduce((acc, row) => ({...acc, [row.key]: row.value}), {}),
            team: teamMembers,
            tasks,
            phases,
            joinRequests: req.user.role === 'admin' ? joinRequests : [],
            content
        };

        res.json(data);
    } catch (err) {
        console.error("Error fetching app seed:", err);
        res.status(500).json({error: "Failed to fetch application seed."});
    }
});

// --- Task Routes ---
app.post('/api/tasks', authenticateToken, async (req, res) => {
    try {
        const {title, description, assignee_id, team, phaseId} = req.body;
        const newTaskId = `t${Date.now()}`;
        const creator_id = req.user.db_id; // --- ADDED: Track creator
        const sql = `INSERT INTO tasks (id, title, description, assignee_id, team, phase_id, status, creator_id)
                     VALUES (?, ?, ?, ?, ?, ?, 'todo', ?)`;
        await db.query(sql, [newTaskId, title, description, assignee_id || null, team, phaseId, creator_id]);
        res.status(201).json({message: "Task created successfully"});
    } catch (err) {
        console.error("Error creating task:", err);
        res.status(400).json({error: err.message});
    }
});

// --- FIXED: Task update authorization now checks admin, assignee, OR creator ---
app.put('/api/tasks/:id', authenticateToken, async (req, res) => {
    try {
        const {title, description, assignee_id, status} = req.body;
        const taskId = req.params.id;

        if (req.user.role !== 'admin') {
            const [taskRows] = await db.query(`SELECT t.creator_id, tm.user_id as assignee_user_id
                                               FROM tasks t
                                                        LEFT JOIN team_members tm ON t.assignee_id = tm.id
                                               WHERE t.id = ?`, [taskId]);
            if (taskRows.length === 0) return res.status(404).json({message: "Task not found."});
            const task = taskRows[0];
            const isAssignee = task.assignee_user_id && task.assignee_user_id === req.user.db_id;
            const isCreator = task.creator_id && task.creator_id === req.user.db_id;
            if (!isAssignee && !isCreator) {
                return res.status(403).json({message: "Forbidden: You can only edit your own tasks or tasks assigned to you."});
            }
        }

        const sql = `UPDATE tasks
                     SET title = ?,
                         description = ?,
                         assignee_id = ?,
                         status = ?
                     WHERE id = ?`;
        await db.query(sql, [title, description, assignee_id || null, status, taskId]);
        res.json({message: "Task updated successfully"});
    } catch (err) {
        console.error("Error updating task:", err);
        res.status(500).json({error: err.message});
    }
});

// --- FIXED: Task status update authorization now checks admin, assignee, OR creator ---
app.put('/api/tasks/:id/status', authenticateToken, async (req, res) => {
    try {
        const {status} = req.body;
        const taskId = req.params.id;

        if (req.user.role !== 'admin') {
            const [taskRows] = await db.query(`SELECT t.creator_id, tm.user_id as assignee_user_id
                                               FROM tasks t
                                                        LEFT JOIN team_members tm ON t.assignee_id = tm.id
                                               WHERE t.id = ?`, [taskId]);
            if (taskRows.length === 0) return res.status(404).json({message: "Task not found."});
            const task = taskRows[0];
            const isAssignee = task.assignee_user_id && task.assignee_user_id === req.user.db_id;
            const isCreator = task.creator_id && task.creator_id === req.user.db_id;
            if (!isAssignee && !isCreator) {
                return res.status(403).json({message: "Forbidden: You can only change status of your own tasks or tasks assigned to you."});
            }
        }

        const [result] = await db.query(`UPDATE tasks
                                         SET status = ?
                                         WHERE id = ?`, [status, taskId]);
        if (result.affectedRows === 0) return res.status(404).json({message: "Task not found"});
        res.json({message: "Task status updated"});
    } catch (err) {
        console.error("Error updating task status:", err);
        res.status(500).json({error: err.message});
    }
});


// --- Team and Member Routes ---
// --- FIXED: Robust authorization check using user_id ---
app.post('/api/team-members/:id/avatar', authenticateToken, upload.single('avatar'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({message: 'No file uploaded.'});
        const memberId = req.params.id;

        if (req.user.role !== 'admin') {
            const [memberRows] = await db.query('SELECT user_id FROM team_members WHERE id = ?', [memberId]);
            if (memberRows.length === 0) return res.status(404).json({message: "Member not found."});
            if (memberRows[0].user_id !== req.user.db_id) {
                return res.status(403).json({message: "Forbidden: You can only change your own avatar."});
            }
        }

        const avatarUrl = `/uploads/${req.file.filename}`;
        await db.query(`UPDATE team_members
                        SET avatar_url = ?
                        WHERE id = ?`, [avatarUrl, memberId]);
        res.json({message: "Avatar updated", avatarUrl});
    } catch (err) {
        res.status(500).json({error: err.message});
    }
});

// --- FIXED: Allows a user to confirm themselves, not just admin ---
app.put('/api/team-members/:id/confirm', authenticateToken, async (req, res) => {
    try {
        const memberId = req.params.id;
        const [memberRows] = await db.query('SELECT user_id FROM team_members WHERE id = ?', [memberId]);

        if (memberRows.length === 0) {
            return res.status(404).json({message: "Member not found"});
        }

        // A user can confirm themselves. An admin can confirm anyone.
        if (req.user.role !== 'admin' && memberRows[0].user_id !== req.user.db_id) {
            return res.status(403).json({message: "Forbidden: You can only confirm your own role."});
        }

        const [result] = await db.query(`UPDATE team_members
                                         SET confirmed = 1
                                         WHERE id = ?`, [memberId]);
        if (result.affectedRows === 0) return res.status(404).json({message: "Member not found"});
        res.json({message: "Member confirmed"});
    } catch (err) {
        console.error("Confirmation error:", err);
        res.status(400).json({error: err.message});
    }
});


// --- Join Request Routes ---
app.post('/api/join-requests', async (req, res) => { // Public endpoint
    try {
        const {name, contact, skills, message} = req.body;
        const sql = `INSERT INTO join_requests (name, contact, skills, message)
                     VALUES (?, ?, ?, ?)`;
        const [result] = await db.query(sql, [name, contact, skills, message]);
        res.status(201).json({message: "Request submitted successfully", id: result.insertId});
    } catch (err) {
        res.status(400).json({error: err.message});
    }
});

// --- FIXED: Approval flow now accepts and creates initial responsibilities ---
app.post('/api/join-requests/:id/approve', authenticateToken, isAdmin, async (req, res) => {
    const dbConnection = await db.getConnection();
    try {
        await dbConnection.beginTransaction();

        const {id} = req.params;
        const {username, password, roles, confirmed, responsibilities} = req.body;

        const [rows] = await dbConnection.query('SELECT * FROM join_requests WHERE id = ?', [id]);
        const request = rows[0];
        if (!request) {
            await dbConnection.rollback();
            return res.status(404).json({message: "Request not found."});
        }

        const [existingUser] = await dbConnection.query('SELECT id FROM users WHERE username = ?', [username]);
        if (existingUser.length > 0) {
            await dbConnection.rollback();
            return res.status(409).json({message: "Username already exists."});
        }

        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        const [newUserResult] = await dbConnection.query(`INSERT INTO users (username, password_hash, role)
                                                          VALUES (?, ?, 'member')`, [username, hashedPassword]);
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
        res.json({message: "Request approved, user and member created.", username, password});

    } catch (err) {
        await dbConnection.rollback();
        console.error("Approval Error: ", err);
        res.status(500).json({error: err.message});
    } finally {
        dbConnection.release();
    }
});

app.delete('/api/join-requests/:id', authenticateToken, isAdmin, async (req, res) => {
    try {
        const [result] = await db.query(`DELETE
                                         FROM join_requests
                                         WHERE id = ?`, [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({message: "Request not found"});
        res.json({message: "Request deleted"});
    } catch (err) {
        res.status(400).json({error: err.message});
    }
});

// --- Settings and Content Routes ---
app.put('/api/settings/active-phase', authenticateToken, isAdmin, async (req, res) => {
    try {
        const {phaseId} = req.body;
        await db.query("UPDATE settings SET value = ? WHERE `key` = 'activePhaseId'", [phaseId]);
        res.json({message: "Active phase updated"});
    } catch (err) {
        res.status(400).json({error: err.message});
    }
});

// --- ADDED: CMS route for updating content ---
app.put('/api/content', authenticateToken, isAdmin, async (req, res) => {
    const {lang, updates} = req.body;
    if (!lang || !Array.isArray(updates)) {
        return res.status(400).json({message: "Invalid request body."});
    }

    const dbConnection = await db.getConnection();
    try {
        await dbConnection.beginTransaction();

        for (const update of updates) {
            // --- SECURITY: Sanitize HTML content before saving ---
            const cleanHTML = DOMPurify.sanitize(update.value);

            await dbConnection.query(
                `INSERT INTO app_content (content_key, lang, value)
                 VALUES (?, ?, ?) ON DUPLICATE KEY
                UPDATE value = ?`,
                [update.key, lang, cleanHTML, cleanHTML]
            );
        }

        await dbConnection.commit();
        res.json({message: "Content updated successfully."});
    } catch (err) {
        await dbConnection.rollback();
        console.error("Content update error:", err);
        res.status(500).json({error: "Failed to update content."});
    } finally {
        dbConnection.release();
    }
});


// --- Serve Main App ---
app.get(/^((?!\/api).)*$/, (req, res) => {
    res.sendFile(path.join(__dirname, 'cityscape-stable-version.html'));
});

// ---------------------------------
// |         Start Server          |
// ---------------------------------
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log("The cityscape backend is ready to receive requests.");
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('SIGINT signal received: closing MySQL pool...');
    await db.end();
    console.log('MySQL pool closed.');
    process.exit(0);
});