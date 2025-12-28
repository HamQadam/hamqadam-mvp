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
const createDOMPurify = require('dompurify');
const { JSDOM } = require('jsdom');
const window = new JSDOM('').window;
const DOMPurify = createDOMPurify(window);


const app = express();
const PORT = 3000;
const JWT_SECRET = 'your-super-secret-key-for-jwt-in-production-v2';
const SALT_ROUNDS = 10;
const ADMIN_PASSWORD = "1234"

// MySQL connection configuration
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: 'your_strong_password', // <<<--- IMPORTANT: Use the password you set for your MySQL instance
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
app.use(express.json({ limit: '5mb' }));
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
        await createTablesFromFile();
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

async function createTablesFromFile() {
    const filePath = path.join(__dirname, "sql/schema.sql");
    if (!fs.existsSync(filePath)) {
        console.error(`Schema file not found at ${filePath}`);
        return;
    }
    const sql = fs.readFileSync(filePath, "utf-8");

    try {
        const statements = sql
            .split(";")
            .map(s => s.trim())
            .filter(s => s.length);

        for (const statement of statements) {
            await db.query(statement);
        }

        console.log("Tables created from SQL file.");
    } catch (err) {
        console.error("Error creating tables from file:", err.message);
        throw err;
    }
}


async function seedDatabase() {
    const [rows] = await db.query("SELECT COUNT(*) as count FROM users where username = 'demo'");
    if (rows[0].count > 0) return console.log("Database already seeded.");

    console.log("Seeding database with initial seed...");

    try {
        // --- 1. Seed Users (and get their IDs for linking) ---
        const hashedPassword = await bcrypt.hash('1234', SALT_ROUNDS);
        const [demoUserResult] = await db.query(`INSERT INTO users (username, password_hash, role, full_name)
                                                   VALUES (?, ?, ?, 'دمو')`, ['demo', hashedPassword, 'member']);

        const adminHashedPassword = await bcrypt.hash(ADMIN_PASSWORD, SALT_ROUNDS);
        const [adminUserResult] = await db.query(`INSERT INTO users (username, password_hash, role, full_name)
                                                   VALUES (?, ?, ?, 'مهدی قربانی')`, ['mahdimq', adminHashedPassword, 'admin']);
        // const adminUserId = adminUserResult.insertId;

        // const memberPassword = await bcrypt.hash('userpass', SALT_ROUNDS);
        // const [saraUserResult] = await db.query(`INSERT INTO users (username, password_hash, role)
        //                                          VALUES (?, ?, ?)`, ['sara', memberPassword, 'member']);
        // const saraUserId = saraUserResult.insertId;

        // const [cityscape] = await db.query(`INSERT INTO projects (owner_id, theme)
        //                  VALUES (?, ?)`, [adminUserId, 'theme-cityscape']);
        //
        // const [hamqadam] = await db.query(`INSERT INTO projects (owner_id, theme)
        //                  VALUES (?, ?)`, [adminUserId, 'theme-hamqadam']);
        //
        // const [cactus] = await db.query(`INSERT INTO projects (owner_id, theme)
        //                  VALUES (?, ?)`, [adminUserId, 'theme-cactus']);


        // --- 2. Seed App Content ---
        // const seedContent = async (id, faName, enName) => {
        //     const content = {
        //         appName: {fa: faName, en: enName},
        //         appDescription: {fa: "زیرساخت یکپارچه ابری", en: "Unified Cloud Infrastructure"},
        //         proposal_vision_title: {fa: "چشم‌انداز (Vision)", en: "Vision"},
        //         proposal_vision_text: {
        //             fa: "هم‌قدم، بستری برای پرورش همکاری، تسهیل شکل‌گیری و پیشرفت کار تیمی، و فراهم آوردن محیطی برای ارائه، کشف و توسعه ایده‌ها، پروژه‌ها و محصولات است.",
        //             en: "Cityscape is a platform for fostering collaboration, facilitating team formation and progress, and providing an environment for presenting, discovering, and developing ideas, projects, and products."
        //         },
        //         proposal_mission_title: {fa: "ماموریت (Mission)", en: "Mission"},
        //         proposal_mission_text: {
        //             fa: "هدف اصلی، ساخت یک پلتفرم آنلاین است که در آن افراد بتوانند تیم تشکیل دهند، پروژه‌ها را آغاز و مدیریت کنند، دانش خود را به اشتراک بگذارند و مسیر یادگیری و حرفه‌ای خود را پیش ببرند.",
        //             en: "The main goal is to build an online platform where individuals can form teams, initiate and manage projects, share their knowledge, and advance their learning and professional careers."
        //         },
        //         proposal_goals_title: {fa: "اهداف (Goals)", en: "Goals"},
        //         proposal_goals_text: {
        //             fa: "هدف اصلی، ساخت یک پلتفرم آنلاین است که در آن افراد بتوانند تیم تشکیل دهند، پروژه‌ها را آغاز و مدیریت کنند، دانش خود را به اشتراک بگذارند و مسیر یادگیری و حرفه‌ای خود را پیش ببرند.",
        //             en: "The main goal is to build an online platform where individuals can form teams, initiate and manage projects, share their knowledge, and advance their learning and professional careers."
        //         },
        //         proposal_features_title: {fa: "ویژگی‌ها (Features)", en: "Features"},
        //         proposal_features_text: {
        //             fa: "هدف اصلی، ساخت یک پلتفرم آنلاین است که در آن افراد بتوانند تیم تشکیل دهند، پروژه‌ها را آغاز و مدیریت کنند، دانش خود را به اشتراک بگذارند و مسیر یادگیری و حرفه‌ای خود را پیش ببرند.",
        //             en: "The main goal is to build an online platform where individuals can form teams, initiate and manage projects, share their knowledge, and advance their learning and professional careers."
        //         },
        //         docs_arch_p1: {
        //             fa: "<p>سیستم هم‌قدم از یک معماری سه لایه سرویس‌گرا بهره می‌برد. تمام منطق‌ها در <strong>هسته مرکزی (Backend)</strong> متمرکز شده و کلاینت‌ها (<strong>وب</strong> و <strong>ربات</strong>) صرفاً مصرف‌کننده و ارائه‌دهنده این منطق‌ها هستند. این معماری انعطاف‌پذیری و توسعه‌پذیری بالایی را فراهم می‌کند.</p>",
        //             en: "<p>The cityscape system utilizes a three-tier service-oriented architecture. All logic is centralized in the <strong>Core Backend</strong>, and clients (<strong>Web</strong> and <strong>Bot</strong>) are merely consumers and presenters of this logic. This architecture provides high flexibility and scalability.</p>"
        //         },
        //         docs_entities: {
        //             fa: `<ul><li><strong>User:</strong> کاربر سیستم که می‌تواند عضو تیم‌ها باشد، تسک دریافت کند و در بحث‌ها شرکت نماید.</li><li><strong>Team:</strong> گروهی از کاربران که برای یک هدف مشترک کار می‌کنند و دارای نقش‌های مختلف هستند.</li><li><strong>Phase:</strong> یک فاز اصلی از پروژه با اهداف، دستاوردها و زمان‌بندی مشخص.</li><li><strong>Task:</strong> یک کار یا وظیفه مشخص در یک فاز که به فردی تخصیص داده شده و دارای وضعیت است.</li></ul>`,
        //             en: `<ul><li><strong>User:</strong> A system user who can be a member of teams, receive tasks, and participate in discussions.</li><li><strong>Team:</strong> A group of users working towards a common goal, holding different roles.</li><li><strong>Phase:</strong> A major phase of the project with specific goals, deliverables, and timelines.</li><li><strong>Task:</strong> A specific task or duty within a phase, assigned to an individual, and has a status.</li></ul>`
        //         },
        //         docs_user_story_list: {
        //             fa: `<ol><li>سارا (توسعه‌دهنده فرانت‌اند) از طریق صفحه ورود وارد پلتفرم می‌شود.</li><li>او ابتدا از بخش «پروپوزال محصول» دیدن می‌کند تا با اهداف کلی پروژه آشنا شود.</li><li>سپس به بخش «تیم» رفته، با اعضا و نقش‌هایشان آشنا می‌شود.</li><li>او در «تایم‌لاین» نگاهی به نقشه راه کلی و جزئیات فاز فعال می‌اندازد.</li><li>در نهایت وارد «بورد تسک‌ها» شده و تسک مربوط به طراحی صفحه اصلی را از ستون 'برای انجام' به ستون 'در حال انجام' منتقل می‌کند.</li></ol>`,
        //             en: `<ol><li>Sarah (a frontend developer) logs into the platform via the login page.</li><li>She first visits the 'Product Proposal' section to understand the project's overall goals.</li><li>Next, she goes to the 'Team' section to get acquainted with members and their roles.</li><li>In the 'Timeline', she reviews the overall roadmap and the details of the active phase.</li><li>Finally, she enters the 'Task Board' and moves the task related to designing the homepage from the 'To Do' column to the 'In Progress' column.</li></ol>`
        //         },
        //     };
        //     const contentInsert = "INSERT INTO app_content (content_key, lang, value, project_id) VALUES ?";
        //     const contentValues = [];
        //     for (const key in content) {
        //         contentValues.push([key, 'fa', content[key].fa, id]);
        //         contentValues.push([key, 'en', content[key].en, id]);
        //     }
        //     await db.query(contentInsert, [contentValues]);
        //
        //
        //     await db.query("INSERT INTO sections (project_id, title, icon, order_index, html_content, page, language) value (?, ?, ?, ?, ?, ?, ?)",
        //         [id, "چشم‌انداز (Vision)", '', 0, "هم‌قدم، بستری برای پرورش همکاری، تسهیل شکل‌گیری و پیشرفت کار تیمی، و فراهم آوردن محیطی برای ارائه، کشف و توسعه ایده‌ها، پروژه‌ها و محصولات است.", 'proposal', 'fa']);
        //
        //     await db.query("INSERT INTO sections (project_id, title, icon, order_index, html_content, page, language) value (?, ?, ?, ?, ?, ?, ?)",
        //         [id, "چشم‌انداز (Vision)", '', 0, "هم‌قدم، بستری برای پرورش همکاری، تسهیل شکل‌گیری و پیشرفت کار تیمی، و فراهم آوردن محیطی برای ارائه، کشف و توسعه ایده‌ها، پروژه‌ها و محصولات است.", 'proposal', 'en']);
        //
        //     await db.query("INSERT INTO sections (project_id, title, icon, order_index, html_content, page, language) value (?, ?, ?, ?, ?, ?, ?)",
        //         [id, "چشم‌انداز (Vision)", '', 0, "هم‌قدم، بستری برای پرورش همکاری، تسهیل شکل‌گیری و پیشرفت کار تیمی، و فراهم آوردن محیطی برای ارائه، کشف و توسعه ایده‌ها، پروژه‌ها و محصولات است.", 'docs', 'fa']);
        //
        //     await db.query("INSERT INTO sections (project_id, title, icon, order_index, html_content, page, language) value (?, ?, ?, ?, ?, ?, ?)",
        //         [id, "چشم‌انداز (Vision)", '', 0, "هم‌قدم، بستری برای پرورش همکاری، تسهیل شکل‌گیری و پیشرفت کار تیمی، و فراهم آوردن محیطی برای ارائه، کشف و توسعه ایده‌ها، پروژه‌ها و محصولات است.", 'docs', 'en']);
        // }
        //
        // await seedContent(cityscape.insertId, 'نمای‌شهر', 'cityscape')
        // await seedContent(hamqadam.insertId, 'هم‌قدم', 'hamqadam')
        // await seedContent(cactus.insertId, 'کاکتوس', 'cactus')


        // // --- 3. Seed Team Members ---
        // const seedTeam = async (id) => {
        //     const team = [
        //         {
        //             id: id + "m1",
        //             name: "مهدی",
        //             user_id: adminUserId,
        //             confirmed: true,
        //             avatar: null,
        //             roles: [{title: "لیدر تیم", tag: "lead"}, {title: "توسعه‌دهنده بک‌اند", tag: "backend"}],
        //             responsibilities: {
        //                 fa: ["معماری و توسعه زیرساخت بک‌اند", "مدیریت کلی تیم و پروژه", "نظارت بر تحویل فازها"],
        //                 en: ["Backend infrastructure architecture & development", "Overall project & team management", "Overseeing phase delivery"]
        //             }
        //         },
        //         {
        //             id: id + "m2",
        //             name: "امیر",
        //             user_id: null,
        //             confirmed: true,
        //             avatar: null,
        //             roles: [{title: "توسعه‌دهنده بک‌اند", tag: "backend"}],
        //             responsibilities: {
        //                 fa: ["توسعه APIهای اصلی سیستم", "مدیریت دیتابیس"],
        //                 en: ["Developing core system APIs", "Database management"]
        //             }
        //         },
        //         {
        //             id: id + "m3",
        //             name: "سارا",
        //             user_id: saraUserId,
        //             confirmed: true,
        //             avatar: null,
        //             roles: [{title: "توسعه‌دهنده فرانت‌اند", tag: "frontend"}],
        //             responsibilities: {
        //                 fa: ["پیاده‌سازی رابط کاربری وب", "اطمینان از تجربه کاربری مناسب"],
        //                 en: ["Implementing the web user interface", "Ensuring a good user experience"]
        //             }
        //         },
        //         {
        //             id: id + "m4",
        //             name: "زهرا",
        //             user_id: null,
        //             confirmed: false,
        //             avatar: null,
        //             roles: [{title: "طراح UI/UX", tag: "design"}],
        //             responsibilities: {
        //                 fa: ["طراحی وایرفریم‌ها و ماکاپ‌ها", "ایجاد راهنمای استایل بصری"],
        //                 en: ["Designing wireframes and mockups", "Creating the visual style guide"]
        //             }
        //         },
        //         {
        //             id: id + "m5",
        //             name: "سینا",
        //             user_id: null,
        //             confirmed: true,
        //             avatar: null,
        //             roles: [{title: "توسعه‌دهنده ربات", tag: "bot"}],
        //             responsibilities: {
        //                 fa: ["توسعه و نگهداری ربات تلگرام", "اتصال ربات به APIهای بک‌اند"],
        //                 en: ["Developing and maintaining the Telegram bot", "Connecting the bot to backend APIs"]
        //             }
        //         }
        //     ];
        //
        //     for (const member of team) {
        //
        //         await db.query("INSERT INTO team_members (id, name, user_id, confirmed, avatar_url) VALUES (?, ?, ?, ?, ?)", [member.id, member.name, member.user_id, member.confirmed, member.avatar]);
        //         await db.query("INSERT INTO project_teams (project_id, member_id, role) VALUES (?, ?, ?)", [id, member.id, 'member']);
        //
        //         for (const r of member.roles) {
        //             await db.query("INSERT INTO roles (member_id, title, tag) VALUES (?, ?, ?)", [member.id, r.title, r.tag]);
        //         }
        //         for (const resp of member.responsibilities.fa) {
        //             await db.query("INSERT INTO responsibilities (member_id, lang, description) VALUES (?, ?, ?)", [member.id, 'fa', resp]);
        //         }
        //         for (const resp of member.responsibilities.en) {
        //             await db.query("INSERT INTO responsibilities (member_id, lang, description) VALUES (?, ?, ?)", [member.id, 'en', resp]);
        //         }
        //     }
        // }
        //
        // await seedTeam(cityscape.insertId)
        // await seedTeam(hamqadam.insertId)
        // await seedTeam(cactus.insertId)
        //
        // // --- 4. Seed Phases ---
        // const seedPhases = async (id) => {
        //     const phases = [
        //         {
        //             id: id + "p1",
        //             title_fa: "فاز ۱: محصول اولیه (MVP)",
        //             title_en: "Phase 1: Minimum Viable Product (MVP)",
        //             goal_fa: "ایجاد یک هسته پایدار با قابلیت‌های اصلی مانند مدیریت تسک، تیم و احراز هویت.",
        //             goal_en: "Create a stable core with essential features like task management, team, and authentication.",
        //             duration: 4,
        //             start_date: "2025-05-21",
        //             end_date: "2025-06-20",
        //             features: {
        //                 fa: ["احراز هویت کامل کاربران", "ساختار اولیه تیم و نقش‌ها", "بورد تسک‌ها با قابلیت درگ-دراپ"],
        //                 en: ["Full User Authentication", "Basic Team & Role Structure", "Task Board with Drag-n-Drop"]
        //             },
        //             scenarios: {
        //                 fa: ["کاربر با اکانت دمو وارد می‌شود", "کاربر تسکی را از 'todo' به 'doing' منتقل می‌کند"],
        //                 en: ["User logs in with demo account", "User moves a task from 'todo' to 'doing'"]
        //             },
        //             weeks: {
        //                 fa: [{num: 1, desc: "راه‌اندازی پروژه و زیرساخت"}, {
        //                     num: 2,
        //                     desc: "توسعه ماژول احراز هویت"
        //                 }, {num: 3, desc: "پیاده‌سازی بورد تسک‌ها"}, {num: 4, desc: "تست و آماده‌سازی نسخه اولیه"}],
        //                 en: [{num: 1, desc: "Project and infra setup"}, {num: 2, desc: "Auth module development"}, {
        //                     num: 3,
        //                     desc: "Task board implementation"
        //                 }, {num: 4, desc: "Testing and MVP prep"}]
        //             }
        //         },
        //         {
        //             id: id + "p2",
        //             title_fa: "فاز ۲: قابلیت‌های همکاری",
        //             title_en: "Phase 2: Collaboration Features",
        //             goal_fa: "افزودن ابزارهای ارتباطی و همکاری بین اعضای تیم.",
        //             goal_en: "Add communication and collaboration tools for team members.",
        //             duration: 6,
        //             start_date: "2025-06-21",
        //             end_date: "2025-08-01",
        //             features: {
        //                 fa: ["سیستم کامنت‌گذاری روی تسک‌ها", "بخش مستندات پروژه"],
        //                 en: ["Commenting system on tasks", "Project documentation section"]
        //             },
        //             scenarios: {
        //                 fa: ["کاربر روی یک تسک کامنت می‌گذارد", "ادمین مستندات پروژه را ویرایش می‌کند"],
        //                 en: ["User comments on a task", "Admin edits project documentation"]
        //             },
        //             weeks: {
        //                 fa: [{num: 1, desc: "طراحی مدل داده کامنت"}, {num: 2, desc: "توسعه API کامنت"}, {
        //                     num: 3,
        //                     desc: "پیاده‌سازی UI کامنت"
        //                 }, {num: 4, desc: "شروع بخش مستندات"}, {num: 5, desc: "توسعه ویرایشگر متن"}, {
        //                     num: 6,
        //                     desc: "تست نهایی فاز ۲"
        //                 }],
        //                 en: [{num: 1, desc: "Comment seed model design"}, {num: 2, desc: "Comment API dev"}, {
        //                     num: 3,
        //                     desc: "Comment UI implementation"
        //                 }, {num: 4, desc: "Docs section kickoff"}, {num: 5, desc: "Text editor development"}, {
        //                     num: 6,
        //                     desc: "Phase 2 final testing"
        //                 }]
        //             }
        //         },
        //     ];
        //     for (const p of phases) {
        //         await db.query("INSERT INTO phases (id, title_fa, title_en, goal_fa, goal_en, duration, start_date, end_date, project_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", [p.id, p.title_fa, p.title_en, p.goal_fa, p.goal_en, p.duration, p.start_date, p.end_date, id]);
        //         for (const f of p.features.fa) await db.query("INSERT INTO features (phase_id, description_fa) VALUES (?, ?)", [p.id, f]);
        //         for (const f of p.features.en) await db.query("INSERT INTO features (phase_id, description_en) VALUES (?, ?)", [p.id, f]);
        //         for (const s of p.scenarios.fa) await db.query("INSERT INTO scenarios (phase_id, description_fa) VALUES (?, ?)", [p.id, s]);
        //         for (const s of p.scenarios.en) await db.query("INSERT INTO scenarios (phase_id, description_en) VALUES (?, ?)", [p.id, s]);
        //         for (const w of p.weeks.fa) await db.query("INSERT INTO weeks (phase_id, week_num, description_fa) VALUES (?, ?, ?)", [p.id, w.num, w.desc]);
        //         for (const w of p.weeks.en) await db.query("INSERT INTO weeks (phase_id, week_num, description_en) VALUES (?, ?, ?)", [p.id, w.num, w.desc]);
        //     }
        // }
        //
        // await seedPhases(cityscape.insertId)
        // await seedPhases(hamqadam.insertId)
        // await seedPhases(cactus.insertId)
        //
        // // --- 5. Seed Tasks ---
        // const seedTasks = async (id) => {
        //     const tasks = [
        //         {
        //             id: id + "t1",
        //             title: "پیاده‌سازی API احراز هویت",
        //             assignee_id: id + "m2",
        //             status: "done",
        //             team: "backend",
        //             phaseId: id + "p1",
        //             description: "JWT based authentication",
        //             creator_id: adminUserId
        //         },
        //         {
        //             id: id + "t2",
        //             title: "طراحی UI صفحه لاگین",
        //             assignee_id: id + "m4",
        //             status: "done",
        //             team: "design",
        //             phaseId: id + "p1",
        //             description: "Figma design for login page",
        //             creator_id: adminUserId
        //         },
        //         {
        //             id: id + "t3",
        //             title: "پیاده‌سازی کامپوننت بورد",
        //             assignee_id: id + "m3",
        //             status: "doing",
        //             team: "frontend",
        //             phaseId: id + "p1",
        //             description: "Create Vue/React component for Kanban board",
        //             creator_id: adminUserId
        //         },
        //         {
        //             id: id + "t4",
        //             title: "ایجاد End-point تسک‌ها",
        //             assignee_id: id + "m1",
        //             status: "doing",
        //             team: "backend",
        //             phaseId: id + "p1",
        //             description: "CRUD APIs for tasks",
        //             creator_id: adminUserId
        //         },
        //         {
        //             id: id + "t5",
        //             title: "طراحی ساختار ربات تلگرام",
        //             assignee_id: id + "m5",
        //             status: "todo",
        //             team: "bot",
        //             phaseId: id + "p1",
        //             description: "Define bot commands and flow",
        //             creator_id: adminUserId
        //         },
        //         {
        //             id: id + "t6",
        //             title: "نوشتن مستندات اولیه API",
        //             assignee_id: id + "m2",
        //             status: "todo",
        //             team: "backend",
        //             phaseId: id + "p1",
        //             description: "Use Swagger/Postman for docs",
        //             creator_id: saraUserId
        //         }
        //     ];
        //     for (const t of tasks) await db.query("INSERT INTO tasks (id, title, assignee_id, status, team, phase_id, description, creator_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [t.id, t.title, t.assignee_id, t.status, t.team, t.phaseId, t.description, t.creator_id]);
        // }
        //
        // seedTasks(cityscape.insertId)
        // seedTasks(hamqadam.insertId)
        // seedTasks(cactus.insertId)

        // // --- 6. Seed Settings ---
        // await db.query("INSERT INTO settings (`key`, value, project_id) VALUES ('cityscape-activePhaseId', 'cityscapep1', ?)", [cityscape.insertId]);
        // await db.query("INSERT INTO settings (`key`, value, project_id) VALUES ('hamqadam-activePhaseId', 'hamqadamp1', ?)", [hamqadam.insertId]);
        // await db.query("INSERT INTO settings (`key`, value, project_id) VALUES ('cactus-activePhaseId', 'cactusp1', ?)", [cactus.insertId]);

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
        const safeFilename = path.basename(file.originalname).replace(/[^a-zA-Z0-9.\-_]/g, '');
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
    if (token == null) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, async (err, user) => {
        if (err) {
            console.error("JWT Verification Error:", err.message);
            return res.sendStatus(403);
        }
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
            [users],
            [settingsRows],
            [teamMembers],
            [projectTeams],
            [roles],
            [responsibilities],
            [tasks],
            [dbPhases],
            [dbFeatures],
            [dbScenarios],
            [dbWeeks],
            [joinRequests],
            [dbContent],
            [projects],
            [sections],
            [sectionFiles],
            [messages],
            [messageViews],
            [messageFiles]
        ] = await Promise.all([
            db.query("SELECT id, avatar_url, full_name, bio, role FROM users"),
            db.query("SELECT * FROM settings"),
            db.query("SELECT * FROM team_members"),
            db.query("SELECT * FROM project_teams"),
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
            db.query("SELECT * FROM app_content"),
            db.query("SELECT * FROM projects"),
            db.query("SELECT * FROM sections"),
            db.query("SELECT * FROM sections_files"),
            db.query("SELECT * FROM messages"),
            db.query("SELECT * FROM message_views"),
            db.query("SELECT * FROM message_files"),
        ]);

        const content = {};
        dbContent.forEach(item => {
            if (!content[item.project_id]) {
                content[item.project_id] = {fa: {}, en: {}};
            }
            content[item.project_id][item.lang][item.content_key] = item.value;
        });

        const proposals = {}
        const documents = {}

        sections.forEach(section => {
            const list = (section.page === 'docs' ? documents[section.project_id] : proposals[section.project_id]) || {};
            if (!list[section.order_index]) {
                list[section.order_index] = {}
            }
            list[section.order_index][section.language] =
                {title: section.title, page: section.page, id: section.id, content: section.html_content, icon: section.icon, files: sectionFiles.filter(f=> f.section_id === section.id)};
            section.page === 'docs' ? documents[section.project_id] = list : proposals[section.project_id] = list;
        })

        const phases = dbPhases.map(phase => ({
            ...phase,
            features: dbFeatures.filter(f => f.phase_id === phase.id),
            scenarios: dbScenarios.filter(s => s.phase_id === phase.id),
            weeks: dbWeeks.filter(w => w.phase_id === phase.id).sort((a, b) => a.week_num - b.week_num).map(w => ({
                num: w.week_num,
                desc: w.description_fa,
                id: w.id,
                is_passed: w.is_passed
            }))
        }));

        const details = {}

        const userProjects = teamMembers.filter(membership => membership.user_id === req.user.db_id).map(membership => ({id: membership.id, project_id: projectTeams.find(t => t.id === membership.team_id).project_id}))

        const projectMembers = {}
        projectTeams.forEach(team => {
            let project = {}
            if (!projectMembers[team.project_id]) projectMembers[team.project_id] = project;
            else project = projectMembers[team.project_id];
            teamMembers.forEach(relation => {
                let membership
                if (relation.team_id !== team.id) return;
                if (!project[relation.user_id]) {
                    membership = {
                        ...users.find(u => u.id === relation.user_id),
                        id: relation.id,
                        user_id: relation.user_id,
                        confirmed: relation.confirmed, roles: [], responsibilities: [], teams: [],
                        project_id: team.project_id,
                    };
                    project[relation.user_id] = membership;
                }
                else membership = project[relation.user_id];
                membership.teams.push(team);
                membership.roles.push(
                    ...(roles.filter(role => relation.id === role.member_id))
                )
                membership.responsibilities.push(
                    ...(responsibilities.filter(resp => resp.member_id === relation.id).map(r => r.description))
                )
            })
        })


        messageViews.forEach(view => {
            const message = messages.find(message => message.id === view.message_id);
            if (!message.views) message.views = [];
            message.views.push(view);
        })

        messageFiles.forEach(file => {
            const message = messages.find(message => message.id === file.message_id);
            if (!message.files) message.files = [];
            message.files.push(file);
        })

        const projectMessages = {}
        messages.forEach(message => {
            if (message.is_broadcast || message.sender_id === req.user.db_id || message.recipient_id === req.user.db_id) {
                if (!projectMessages[message.project_id]) {
                    projectMessages[message.project_id] = [];
                }
                projectMessages[message.project_id].push(message);
            }
        })

        projects.filter(p => req.user.role === 'admin' || userProjects.find(item => item.project_id === p.id)).forEach(project => {
            details[project.id] = {
                settings: settingsRows.filter(s => s.project_id === project.id)
                    .reduce((acc, row) => ({...acc, [row.key]: row.value}), {}),
                team: Object.values(projectMembers[project.id]).filter(team => team.project_id === project.id).map(m => {
                    const user = users.find(u => u.id === m.user_id)
                    return {...user, ...m};
                }),
                tasks: tasks.filter(task =>
                    (phases.filter(phase => phase.id === task.phase_id)[0] || {project_id: null}).project_id === project.id),
                phases: phases.filter(phase => phase.project_id === project.id),
                joinRequests: req.user.role === 'admin' ? joinRequests.filter(j => j.project_id === project.id) : [],
                content: content[project.id],
                projectInfo: project,
                proposal: proposals[project.id],
                document: documents[project.id],
                messages: projectMessages[project.id]
            }
        })

        const data = {
            user: {username: req.user.username, id: req.user.db_id, role: req.user.role},
            projects: details,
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

        const [memberRows] = await db.query('SELECT user_id FROM team_members WHERE id = ?', [memberId]);
        if (memberRows.length === 0) return res.status(404).json({message: "Member not found."});
        if (req.user.role !== 'admin') {
            if (memberRows[0].user_id !== req.user.db_id) {
                return res.status(403).json({message: "Forbidden: You can only change your own avatar."});
            }
        }

        const avatarUrl = `/uploads/${req.file.filename}`;

        await db.query(`UPDATE users
                        SET avatar_url = ?
                        WHERE id = ?`, [avatarUrl, memberRows[0].user_id]);
        res.json({message: "Avatar updated", avatarUrl});
    } catch (err) {
        res.status(500).json({error: err.message});
    }
});

// --- FIXED: Allows a user to confirm themselves, not just admin ---
app.put('/api/team-members/:id/confirm', authenticateToken, async (req, res) => {
    try {
        const memberId = req.params.id;
        const [memberRows] = await db.query('SELECT user_id, team_id FROM team_members WHERE id = ?', [memberId]);

        if (memberRows.length === 0) {
            return res.status(404).json({message: "Member not found"});
        }

        // A user can confirm themselves. An admin can confirm anyone.
        if (req.user.role !== 'admin' && memberRows[0].user_id !== req.user.db_id) {
            return res.status(403).json({message: "Forbidden: You can only confirm your own role."});
        }


        const [teams] = await db.query("SELECT * FROM project_teams");
        const projectId = teams.find(t => t.id === memberRows[0].team_id).project_id

        const team_ids = teams.filter(t => t.project_id === projectId).map(t => t.id)

        const [memberships] = await db.query("SELECT * FROM team_members WHERE user_id = ? AND team_id IN (?)", [req.user.db_id, team_ids]);

        for (const item of memberships) {
            const [result] = await db.query(`UPDATE team_members
                                         SET confirmed = 1
                                         WHERE id = ?`, [item.id]);
            if (result.affectedRows === 0) return res.status(404).json({message: "Member not found"});
        }
        res.json({message: "Member confirmed"});
    } catch (err) {
        console.error("Confirmation error:", err);
        res.status(400).json({error: err.message});
    }
});


// --- Join Request Routes ---
app.post('/api/join-requests', async (req, res) => { // Public endpoint
    try {
        const {name, contact, skills, message, project_id} = req.body;
        const sql = `INSERT INTO join_requests (name, contact, skills, message, project_id)
                     VALUES (?, ?, ?, ?, ?)`;
        const [result] = await db.query(sql, [name, contact, skills, message, project_id]);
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
        const {username, password, teams, confirmed, responsibilities, projectId} = req.body;

        const [rows] = await dbConnection.query('SELECT * FROM join_requests WHERE id = ?', [id]);
        const request = rows[0];
        if (!request) {
            await dbConnection.rollback();
            return res.status(404).json({message: "Request not found."});
        }

        const [existingUser] = await dbConnection.query('SELECT id FROM users WHERE username = ?', [username]);
        let newUserId;
        let oldPassword;
        if (existingUser.length > 0) {
            newUserId = existingUser[0].id;
            oldPassword = ''
            // await dbConnection.rollback();
            // return res.status(409).json({message: "Username already exists."});
        } else {
            const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

            const [newUserResult] = await dbConnection.query(`INSERT INTO users (username, password_hash, role, full_name)
                                                          VALUES (?, ?, 'member', ?)`, [username, hashedPassword, request.name]);
            newUserId = newUserResult.insertId;
        }





        const [fountTeams] = await dbConnection.query("SELECT * FROM project_teams WHERE project_id = ? AND team_name IN (?)", [projectId, teams]);

        const team_ids = []
        for (const team of teams) {
            const found = fountTeams.find(t => t.team_name === team)
            if (!found) {
                const [insertedTeam] = await dbConnection.query("INSERT INTO project_teams (project_id, team_name) VALUES (?, ?)", [projectId, team])
                team_ids.push({id: insertedTeam.insertId, name: team})
            } else {
                team_ids.push({id: found.id, name: found.team_name})
            }
        }

        let lastMemberId
        for (const team_id of team_ids) {
            const [newMember] = await dbConnection.query("INSERT INTO team_members (user_id, team_id, confirmed) VALUES (?, ?, ?)", [newUserId, team_id.id, confirmed || false]);

            const newMemberId = newMember.insertId;
            lastMemberId = newMemberId;
            // for (const role of roles) {
                await dbConnection.query("INSERT INTO roles (member_id, title, tag) VALUES (?, ?, ?)", [newMemberId, team_id.name, team_id.name]);
            // }

        }

        // Add responsibilities
        if (responsibilities && responsibilities.fa) {
            for (const resp of responsibilities.fa) {
                await dbConnection.query("INSERT INTO responsibilities (member_id, lang, description) VALUES (?, ?, ?)", [lastMemberId, 'fa', resp]);
            }
        }

        if (responsibilities && responsibilities.en) {
            for (const resp of responsibilities.en) {
                await dbConnection.query("INSERT INTO responsibilities (member_id, lang, description) VALUES (?, ?, ?)", [lastMemberId, 'en', resp]);
            }
        }

        await dbConnection.query('DELETE FROM join_requests WHERE id = ?', [id]);

        await dbConnection.commit();
        res.json({message: "Request approved, user and member created.", username, password: !!oldPassword ? oldPassword : password});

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

// ==========================
// Project management
// ==========================
app.put("/api/projects/:id", authenticateToken, async (req, res) => {
    try {
        const {title, description, language, publish, active} = req.body;
        const projectId = req.params.id;

        const titleSql = `UPDATE projects
                                SET is_active = ?, private =?
                                WHERE id = ?`;
        await db.query(titleSql, [active, !publish, projectId]);


        const [exists] = await db.query("SELECT * FROM app_content WHERE project_id = ? AND lang = ? AND content_key = 'appName'",
            [projectId, language]);

        if (exists.length > 0) {
            const titleSql = `UPDATE app_content
                                SET value = ?
                                WHERE project_id = ? AND lang = ? AND content_key = 'appName'`;
            await db.query(titleSql, [title, projectId, language]);

            const descriptionSql = `UPDATE app_content
                     SET value = ?
                     WHERE project_id = ? AND lang = ? AND content_key = 'appDescription'`;
            await db.query(descriptionSql, [description, projectId, language]);
        } else {
            await db.query('INSERT INTO app_content (content_key, lang, value, project_id) VALUES (?, ?, ?, ?)',
                ['appName', language, title, projectId])
            await db.query('INSERT INTO app_content (content_key, lang, value, project_id) VALUES (?, ?, ?, ?)',
                ['appDescription', language, description, projectId])
        }

        res.json({message: "Project updated successfully"});
    } catch (err) {
        console.error("Error editing project:", err);
        res.status(400).json({error: err.message});
    }
})

app.post("/api/projects/", authenticateToken, async (req, res) => {
    try {
        const {title, description, language} = req.body;
        const creator_id = req.user.db_id; // --- ADDED: Track creator
        const projectSql = `INSERT INTO projects (owner_id) VALUES (?)`;
        const [project] = await db.query(projectSql, [creator_id]);
        const [team] = await db.query("INSERT INTO project_teams (project_id, team_name) VALUES (?, 'leadership')", [project.insertId]);
        await db.query("INSERT INTO team_members (user_id, team_id, confirmed) VALUES (?, ?, 1)", [creator_id, team.insertId])

        await db.query('INSERT INTO app_content (content_key, lang, value, project_id) VALUES (?, ?, ?, ?)',
            ['appName', language, title, project.insertId])
        await db.query('INSERT INTO app_content (content_key, lang, value, project_id) VALUES (?, ?, ?, ?)',
            ['appDescription', language, description, project.insertId])

        res.status(201).json({message: "Project created successfully"});
    } catch (err) {
        console.error("Error creating project:", err);
        res.status(400).json({error: err.message});
    }
})


// =================================================================
// |      NEW: Dynamic Content & Timeline Management API           |
// =================================================================

// --- Sections API (For Proposal & Docs) ---

// GET sections for a specific page and project
app.get('/api/projects/:projectId/sections', authenticateToken, async (req, res) => {
    try {
        const { projectId } = req.params;
        const { page } = req.query; // 'proposal' or 'docs'
        const [sections] = await db.query(
            'SELECT * FROM sections WHERE project_id = ? AND page = ? ORDER BY order_index ASC',
            [projectId, page]
        );
        for (let section of sections) {
            const [files] = await db.query('SELECT * FROM sections_files WHERE section_id = ?', [section.id]);
            section.files = files;
        }
        res.json(sections);
    } catch (err) {
        console.error("Error fetching sections:", err);
        res.status(500).json({ error: err.message });
    }
});

// CREATE a new section
app.post('/api/sections', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { project_id, title, icon, page, content, language } = req.body;
        // Get max order_index and add 1
        const [[{ max_order }]] = await db.query(
            'SELECT COALESCE(MAX(order_index), -1) as max_order FROM sections WHERE project_id = ? AND page = ?',
            [project_id, page]
        );
        const order_index = max_order + 1;

        const [result] = await db.query(
            'INSERT INTO sections (project_id, title, icon, order_index, html_content, page, language) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [project_id, title, icon, order_index, content, page, language]
        );
        res.status(201).json({ id: result.insertId, order_index, content, title, page});
    } catch (err) {
        console.error("Error creating section:", err);
        res.status(500).json({ error: err.message });
    }
});

// UPDATE a section
app.put('/api/sections/:sectionId', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { sectionId } = req.params;
        const { title, icon, content } = req.body;
        const clean_html = DOMPurify.sanitize(content);

        await db.query(
            'UPDATE sections SET  title = ?, icon = ?, html_content  = ? WHERE id = ?',
            [title, icon, clean_html, sectionId]
        );
        res.json({ message: 'Section updated successfully' });
    } catch (err) {
        console.error("Error updating section:", err);
        res.status(500).json({ error: err.message });
    }
});

// Reorder a section
app.put('/api/sections-orders', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { sections } = req.body;

        for (let i = 0; i < sections.length; i++) {
            await db.query(
                'UPDATE sections SET order_index = ? WHERE id = ?',
                [i, sections[i]]
            )
        }
        res.json({ message: 'Sections reordered successfully' });
    } catch (err) {
        console.error("Error reordering sections:", err);
        res.status(500).json({ error: err.message });
    }
});

// DELETE a section
app.delete('/api/sections/:sectionId', authenticateToken, isAdmin, async (req, res) => {
    try {
        await db.query('DELETE FROM sections WHERE id = ?', [req.params.sectionId]);
        res.status(204).send();
    } catch (err) {
        console.error("Error deleting section:", err);
        res.status(500).json({ error: err.message });
    }
});

// UPLOAD a file for a section
app.post('/api/sections/:sectionId/files', authenticateToken, isAdmin, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: 'No file uploaded.' });
        const { sectionId } = req.params;
        const { title, description } = req.body;
        const file_url = `/uploads/${req.file.filename}`;

        const [result] = await db.query(
            'INSERT INTO sections_files (section_id, title, description, file_url) VALUES (?, ?, ?, ?)',
            [sectionId, title, description || null, file_url]
        );
        res.status(201).json({ id: result.insertId, file_url, title, description });
    } catch (err) {
        console.error("Error uploading file:", err);
        res.status(500).json({ error: err.message });
    }
});

// DELETE a section file
app.delete('/api/sections_files/:fileId', authenticateToken, isAdmin, async (req, res) => {
    try {
        // Optional: Delete the actual file from the server's filesystem
        const [[file]] = await db.query('SELECT file_url FROM sections_files WHERE id = ?', [req.params.fileId]);
        if (file && file.file_url) {
            const filePath = path.join(__dirname, file.file_url);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }
        await db.query('DELETE FROM sections_files WHERE id = ?', [req.params.fileId]);
        res.status(204).send();
    } catch (err) {
        console.error("Error deleting file:", err);
        res.status(500).json({ error: err.message });
    }
});

// --- Timeline API (Phases, Weeks, Features, etc.) ---

// CREATE a new Phase
app.post('/api/phases', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { project_id, title_fa, title_en, goal_fa, goal_en, duration } = req.body;
        // Simple end_date calculation
        const [endDates] = await db.query("SELECT end_date FROM phases WHERE project_id = ?", [project_id]);
        let start_date = new Date();
        endDates.forEach(endDate => {
            if (new Date(endDate.end_date) > start_date) {
                start_date = new Date(endDate.end_date);
                start_date.setDate(start_date.getDate() + 1);
            }
        })
        const endDate = new Date(start_date);
        endDate.setDate(endDate.getDate() + duration * 7);
        const end_date_str = endDate.toISOString().split('T')[0];

        const [activePhases] = await db.query("SELECT * FROM phases WHERE project_id = ? AND is_active_phase = 1", [project_id]);

        const [createdPhase] = await db.query(
            `INSERT INTO phases (project_id, title_fa, title_en, goal_fa, goal_en, duration, start_date, end_date, is_active_phase) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [project_id, title_fa, title_en, goal_fa, goal_en, duration, start_date, end_date_str, activePhases.length === 0]
        );

        for (let i = 0; i < duration; i++) {
            const date = new Date(start_date);
            await db.query(
                `INSERT INTO weeks (phase_id, week_num, start_date, is_passed) VALUES (?, ?, ?, ?)`,
                [createdPhase.insertId, i+1, date, 0]
            );
        }

        res.status(201).json( {project_id, title_fa, title_en, goal_fa, goal_en, duration, start_date, end_date: end_date_str, is_active_phase: activePhases.length === 0} );
    } catch (err) {
        console.error("Error creating phase:", err);
        res.status(500).json({ error: err.message });
    }
});

// Set Active Phase
app.put('/api/phases/active-phase', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { project_id, phase_id } = req.body;
        await db.query(
            `UPDATE phases SET is_active_phase = 0 WHERE project_id = ?`, [project_id]
        );
        await db.query(
            `UPDATE phases SET is_active_phase = 1 WHERE project_id = ? AND id = ?`, [project_id, phase_id]
        );

        res.status(201).json( {message: "Active phase selected."} );
    } catch (err) {
        console.error("Error activating phase:", err);
        res.status(500).json({ error: err.message });
    }
});

// UPDATE a phase
app.put('/api/phases/:phaseId', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { phaseId } = req.params;
        const { title_fa, title_en, goal_fa, goal_en, duration } = req.body;

        if (!title_fa && !goal_fa) {
            await db.query(
                'UPDATE phases SET title_en = ? , goal_en  = ? WHERE id = ?',
                [title_en, goal_en, phaseId]
            );
        } else if (!title_en && !goal_en) {
            await db.query(
                'UPDATE phases SET title_fa = ? , goal_fa = ? WHERE id = ?',
                [title_fa, goal_fa, phaseId]
            );
        } else {
            await db.query(
                'UPDATE phases SET title_fa = ? , title_en  = ?, goal_fa  = ?, goal_en  = ? WHERE id = ?',
                [title_fa, title_en, goal_fa, goal_en, phaseId]
            );
        }
        res.json({ message: 'Phase updated successfully' });
    } catch (err) {
        console.error("Error updating Phase:", err);
        res.status(500).json({ error: err.message });
    }
});

// UPDATE Weeks for a Phase
app.put('/api/weeks/:week_id', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { week_id } = req.params;
        const { description_fa, description_en, is_done } = req.body;

        if (!description_fa) {
            await db.query(
                `UPDATE weeks SET description_en = ?, is_passed = ? WHERE id = ?`,
                [description_en, is_done, week_id]
            );
        } else if (!description_en) {
            await db.query(
                `UPDATE weeks SET description_fa = ?, is_passed = ? WHERE id = ?`,
                [description_fa, is_done, week_id]
            );
        } else {
            await db.query(
                `UPDATE weeks SET description_fa = ?, description_en = ?, is_passed = ? WHERE id = ?`,
                [description_fa, description_en, is_done, week_id]
            );
        }

        res.status(200).json({ message: "Weeks updated successfully" });
    } catch (err) {
        console.error("Error creating week:", err);
        res.status(500).json({ error: err.message });
    }
});

// CREATE a Feature (e.g., mark as done)
app.post('/api/features', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { is_done, phase_id, description_fa, description_en } = req.body;
        const [inserted] = await db.query('INSERT INTO features (phase_id, description_fa, description_en, is_done) VALUES (?, ?, ?, ?)', [phase_id, description_fa, description_en, is_done]);
        res.status(201).json({ message: 'Feature created successfully.', id: inserted.insertId });
    } catch (err) {
        console.error("Error updating feature:", err);
        res.status(500).json({ error: err.message });
    }
});

// CREATE a Scenario (e.g., mark as done)
app.post('/api/scenarios', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { is_done, phase_id, description_fa, description_en } = req.body;
        const [inserted] = await db.query('INSERT INTO scenarios (phase_id, description_fa, description_en, is_done) VALUES (?, ?, ?, ?)', [phase_id, description_fa, description_en, is_done]);
        res.status(201).json({ message: 'Scenario created successfully.', id: inserted.insertId });
    } catch (err) {
        console.error("Error updating scenario:", err);
        res.status(500).json({ error: err.message });
    }
});

// UPDATE a Feature (e.g., mark as done)
app.put('/api/features/:featureId', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { featureId } = req.params;
        const { is_done, description_fa, description_en } = req.body;
        if (!description_fa) {
            await db.query('UPDATE features SET is_done = ?, description_en = ?  WHERE id = ?', [is_done, description_en, featureId]);
        } else if (!description_en) {
            await db.query('UPDATE features SET is_done = ?, description_fa = ?  WHERE id = ?', [is_done, description_fa, featureId]);
        } else {
            await db.query('UPDATE features SET is_done = ?, description_en = ?, description_fa = ?  WHERE id = ?', [is_done, description_en, description_fa, featureId]);
        }
        res.json({ message: 'Feature updated successfully.' });
    } catch (err) {
        console.error("Error updating feature:", err);
        res.status(500).json({ error: err.message });
    }
});

// UPDATE a Scenario (e.g., mark as done)
app.put('/api/scenarios/:scenarioId', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { scenarioId } = req.params;
        const { is_done, description_fa, description_en } = req.body;
        if (!description_fa) {
            await db.query('UPDATE scenarios SET is_done = ?, description_en = ?  WHERE id = ?', [is_done, description_en, scenarioId]);
        } else if (!description_en) {
            await db.query('UPDATE scenarios SET is_done = ?, description_fa = ?  WHERE id = ?', [is_done, description_fa, scenarioId]);
        } else {
            await db.query('UPDATE scenarios SET is_done = ?, description_en = ?, description_fa = ?  WHERE id = ?', [is_done, description_en, description_fa, scenarioId]);
        }
        res.json({ message: 'Scenario updated successfully.' });
    } catch (err) {
        console.error("Error updating scenario:", err);
        res.status(500).json({ error: err.message });
    }
});

// DELETE a scenario
app.delete('/api/scenarios/:itemId', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { itemId } = req.params;
        await db.query('DELETE FROM scenarios WHERE id = ?', [itemId]);
        res.status(204).send();
    } catch (err) {
        console.error("Error deleting scenario:", err);
        res.status(500).json({ error: err.message });
    }
});

// DELETE a feature
app.delete('/api/features/:itemId', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { itemId } = req.params;
        await db.query('DELETE FROM features WHERE id = ?', [itemId]);
        res.status(204).send();
    } catch (err) {
        console.error("Error deleting feature:", err);
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/public-projects', async (req, res) => {
    try {
        const [projects] = await db.query("SELECT * FROM projects WHERE is_active = 1 AND private = 0");
        for (const project of projects) {
            const [sections] = await db.query("SELECT * FROM sections WHERE project_id = ? AND page = 'proposal'", [project.id]);
            project.sections = sections.sort((a, b) => a.order_index - b.order_index);

            const [roles] = await db.query("SELECT * FROM roles")
            const [allMembers] = await db.query("SELECT * FROM team_members")
            const users = {}
            const [teams] = await db.query("SELECT * FROM project_teams WHERE project_id = ?", [project.id]);
            for (const team of teams) {
                const [members] = await db.query("SELECT * FROM team_members WHERE team_id = ?", [team.id]);
                for (const member of members) {
                    const [user] = await db.query("SELECT full_name, bio, avatar_url, id FROM users WHERE id = ?", [member.user_id]);
                    users[user[0].id] = {
                        ...user[0],
                        roles: roles.filter(role => allMembers.find(i => i.user_id === user[0].id && i.id === role.member_id) )
                    }
                }
            }
            project.members = Object.values(users);

            const content = {fa: {}, en: {}}
            const [contents] = await db.query("SELECT * FROM app_content WHERE project_id = ?", [project.id]);
            for (const c of contents) {
                content[c.lang][c.content_key] = c.value;
            }
            project.content = content;
        }
        res.json({ projects });
    } catch (err) {
        console.error("Error fetching public-projects page:", err);
        res.status(500).json({ error: err.message });
    }
})

app.post('/api/messages/:projectId', authenticateToken, upload.single('file'), async (req, res) => {
    try {
        const { projectId } = req.params;
        const user_id = req.user.db_id;
        const { recipient_id, content } = req.body;

        let file_urls = []
        if (req.files || req.file) file_urls = (req.files || [req.file]).map(f => {
            return `/uploads/${f.filename}`
        });

        let insertedId;
        if (!!recipient_id) {
            const [insertedMessage] = await db.query("INSERT INTO messages (sender_id, recipient_id, is_broadcast, content, project_id) VALUES (?, ?, ?, ?, ?)",
                [user_id, recipient_id, 0, content, projectId]);
            insertedId = insertedMessage.insertId;

        } else {
            const [insertedMessage] = await db.query("INSERT INTO messages (sender_id, is_broadcast, content, project_id) VALUES (?, ?, ?, ?)",
                [user_id, 1, content, projectId]);
            insertedId = insertedMessage.insertId;
        }


        for (const file_url of file_urls) {
            await db.query(
                'INSERT INTO message_files (message_id, file_url, description) VALUES (?, ?, ?)',
                [insertedId, file_url, '']
            );
        }

        res.status(201).json({ file_urls, message: "Message successfully sent." });
    } catch (err) {
        console.error("Error sending message:", err);
        res.status(500).json({ error: "Error sending message:" });
    }
})

app.put('/api/view-message/:messageId', authenticateToken, async (req, res) => {
    try {
        const { messageId } = req.params;
        const user_id = req.user.db_id;

        const [views] = await db.query("SELECT * FROM message_views WHERE message_id = ? AND user_id = ?", [messageId, user_id]);
        if (views.length > 0) return res.json({ message: "Message already viewed." });
        await db.query("INSERT INTO message_views (message_id, user_id) VALUES (?, ?)", [messageId, user_id]);

        res.status(200).json({ message: "Message successfully viewed." });
    } catch (err) {
        console.error("Error viewing message:", err);
        res.status(500).json({ error: "Error viewing message:" });
    }
})

// --- Serve Main App ---
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// --- Serve Main App ---
app.get('/landing', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/panel/index.html'));
});

app.get('/project-request', (req, res) => {
    res.sendFile(path.join(__dirname, `public/panel/new-project-form.html`));
});

app.get('/join-request', (req, res) => {
    res.sendFile(path.join(__dirname, `public/panel/project-proposal.html`));
});



// ---------------------------------
// |         Start Server          |
// ---------------------------------
app.listen(PORT,() => {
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