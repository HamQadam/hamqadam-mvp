// backend/db/init.js

const db = require('../config/db');
const bcrypt = require('bcrypt');
const createDOMPurify = require('dompurify');
const { JSDOM } = require('jsdom');

const window = new JSDOM('').window;
const DOMPurify = createDOMPurify(window);
const SALT_ROUNDS = 10;

async function createTables() {
    console.log("Creating tables for multi-project architecture...");
    const createStatements = [
        // --- NEW: Projects Table ---
        // The central table for all projects.
        `CREATE TABLE IF NOT EXISTS projects (
            id VARCHAR(50) PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            tagline VARCHAR(255),
            logo_url VARCHAR(255),
            theme VARCHAR(50) DEFAULT 'theme-dark',
            status VARCHAR(50) DEFAULT 'pending' COMMENT 'pending, active, archived',
            created_by INT,
            FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE SET NULL
        )`,

        // --- NEW: Dynamic Content Sections Table ---
        // This table will hold all dynamic content for pages like proposal, docs, etc.
        `CREATE TABLE IF NOT EXISTS content_sections (
            id INT PRIMARY KEY AUTO_INCREMENT,
            project_id VARCHAR(50) NOT NULL,
            page_type VARCHAR(50) NOT NULL COMMENT 'e.g., proposal, docs',
            section_order INT NOT NULL DEFAULT 0,
            section_type VARCHAR(50) NOT NULL COMMENT 'e.g., text, image, diagram, file',
            title_fa TEXT,
            title_en TEXT,
            content_fa JSON,
            content_en JSON,
            styles JSON,
            icon VARCHAR(100),
            FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
        )`,

        // --- NEW: Project Creation Requests Table ---
        `CREATE TABLE IF NOT EXISTS project_creation_requests (
            id INT PRIMARY KEY AUTO_INCREMENT,
            project_name VARCHAR(255) NOT NULL,
            tagline TEXT,
            vision TEXT,
            contact_info VARCHAR(255),
            status VARCHAR(50) DEFAULT 'pending'
        )`,

        // --- MODIFIED: Existing tables now reference a project_id ---
        `CREATE TABLE IF NOT EXISTS users (id INT PRIMARY KEY AUTO_INCREMENT, username VARCHAR(255) UNIQUE NOT NULL, password_hash VARCHAR(255) NOT NULL, role VARCHAR(50) NOT NULL DEFAULT 'member')`,

        // No longer using app_content, it's replaced by content_sections
        // `DROP TABLE IF EXISTS app_content`,

        `CREATE TABLE IF NOT EXISTS team_members (
            id VARCHAR(255) PRIMARY KEY,
            project_id VARCHAR(50),
            user_id INT,
            name VARCHAR(255) NOT NULL,
            avatar_url VARCHAR(255),
            confirmed BOOLEAN NOT NULL DEFAULT false,
            UNIQUE KEY unique_user_project (user_id, project_id),
            FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE,
            FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
        )`,
        `CREATE TABLE IF NOT EXISTS roles (id INT PRIMARY KEY AUTO_INCREMENT, member_id VARCHAR(255), title VARCHAR(255), tag VARCHAR(255), FOREIGN KEY(member_id) REFERENCES team_members(id) ON DELETE CASCADE)`,
        `CREATE TABLE IF NOT EXISTS responsibilities (id INT PRIMARY KEY AUTO_INCREMENT, member_id VARCHAR(255), lang VARCHAR(5), description TEXT, FOREIGN KEY(member_id) REFERENCES team_members(id) ON DELETE CASCADE)`,
        `CREATE TABLE IF NOT EXISTS phases (id VARCHAR(255) PRIMARY KEY, project_id VARCHAR(50), title_fa TEXT, title_en TEXT, goal_fa TEXT, goal_en TEXT, duration INT, start_date DATE, end_date DATE, FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE)`,
        `CREATE TABLE IF NOT EXISTS tasks (id VARCHAR(255) PRIMARY KEY, project_id VARCHAR(50), title TEXT, description TEXT, status VARCHAR(50) NOT NULL DEFAULT 'todo', team VARCHAR(50), phase_id VARCHAR(255), assignee_id VARCHAR(255), creator_id INT, FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE, FOREIGN KEY(phase_id) REFERENCES phases(id), FOREIGN KEY(assignee_id) REFERENCES team_members(id) ON DELETE SET NULL, FOREIGN KEY(creator_id) REFERENCES users(id) ON DELETE SET NULL)`,

        // Join requests are now project-specific
        `CREATE TABLE IF NOT EXISTS join_requests (
            id INT PRIMARY KEY AUTO_INCREMENT,
            project_id VARCHAR(50),
            name VARCHAR(255) NOT NULL,
            contact VARCHAR(255),
            skills TEXT,
            message TEXT,
            status VARCHAR(50) DEFAULT 'pending',
            FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
        )`,

        // Settings are now project-specific
        `CREATE TABLE IF NOT EXISTS settings (
            id INT PRIMARY KEY AUTO_INCREMENT,
            project_id VARCHAR(50) NOT NULL,
            setting_key VARCHAR(255) NOT NULL,
            value TEXT,
            UNIQUE KEY unique_key_project (project_id, setting_key),
            FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
        )`
    ];

    const dbConnection = await db.getConnection();
    try {
        await dbConnection.beginTransaction();
        for (const statement of createStatements) {
            // A simple way to ignore "Table already exists" errors without complex parsing
            try {
                await dbConnection.query(statement);
            } catch (err) {
                if (!err.message.includes("already exists")) {
                    console.warn(`Warning during table creation: ${err.message}`);
                }
            }
        }
        await dbConnection.commit();
        console.log("Tables are ready or already exist.");
    } catch (err) {
        await dbConnection.rollback();
        console.error("Error creating tables:", err.message);
        throw err;
    } finally {
        dbConnection.release();
    }
}

async function seedDatabase() {
    const [rows] = await db.query("SELECT COUNT(*) as count FROM projects");
    if (rows[0].count > 0) return console.log("Database already seeded with projects.");

    console.log("Seeding database with initial project...");

    // 1. Create a user first
    const hashedPassword = await bcrypt.hash('1234', SALT_ROUNDS);
    const [adminUserResult] = await db.query(`INSERT IGNORE INTO users (id, username, password_hash, role) VALUES (?, ?, ?, ?)`, [1, 'demo', hashedPassword, 'admin']);
    const adminUserId = adminUserResult.insertId || 1;

    // 2. Create the first project
    const projectId = 'hamqadam-v1';
    await db.query(`INSERT INTO projects (id, name, tagline, logo_url, theme, status, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [projectId, 'هم‌قدم', 'پلتفرم مدیریت و توسعه پروژه شما', 'assets/images/hamqadam-logo.png', 'theme-dark', 'active', adminUserId]);

    // 3. Seed dynamic content for the proposal page of this project
    const proposalSections = [
        {
            type: 'text',
            title_fa: 'چشم‌انداز (Vision)',
            title_en: 'Vision',
            icon: 'fas fa-eye',
            content_fa: JSON.stringify({ text: 'هم‌قدم، بستری برای پرورش همکاری، تسهیل شکل‌گیری و پیشرفت کار تیمی، و فراهم آوردن محیطی برای ارائه، کشف و توسعه ایده‌ها، پروژه‌ها و محصولات است.' }),
            content_en: JSON.stringify({ text: 'Ham-Qadam is a platform for fostering collaboration, facilitating team formation and progress, and providing an environment for presenting, discovering, and developing ideas, projects, and products.' })
        },
        {
            type: 'text',
            title_fa: 'ماموریت (Mission)',
            title_en: 'Mission',
            icon: 'fas fa-bullseye',
            content_fa: JSON.stringify({ text: 'هدف اصلی، ساخت یک پلتفرم آنلاین است که در آن افراد بتوانند تیم تشکیل دهند، پروژه‌ها را آغاز و مدیریت کنند، دانش خود را به اشتراک بگذارند و مسیر یادگیری و حرفه‌ای خود را پیش ببرند.' }),
            content_en: JSON.stringify({ text: 'The main goal is to build an online platform where individuals can form teams, initiate and manage projects, share their knowledge, and advance their learning and professional careers.' })
        }
    ];

    for (const [index, section] of proposalSections.entries()) {
        await db.query(
            `INSERT INTO content_sections (project_id, page_type, section_order, section_type, title_fa, title_en, content_fa, content_en, icon) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [projectId, 'proposal', index, section.type, section.title_fa, section.title_en, section.content_fa, section.content_en, section.icon]
        );
    }

    // 4. Seed other project-specific seed like team, phases, etc.
    // Example: Add a team member to the new project
    const memberId = 'm1';
    await db.query(`INSERT INTO team_members (id, project_id, user_id, name, confirmed) VALUES (?, ?, ?, ?, ?)`,
        [memberId, projectId, adminUserId, 'مهدی', true]);
    await db.query(`INSERT INTO roles (member_id, title, tag) VALUES (?, ?, ?)`, [memberId, 'رهبر تیم', 'lead']);

    console.log("Database seeding completed.");
}

async function initializeDatabase() {
    try {
        await createTables();
        await seedDatabase();
    } catch (err) {
        console.error("Error during database initialization:", err.message);
        throw err;
    }
}

module.exports = { initializeDatabase };
