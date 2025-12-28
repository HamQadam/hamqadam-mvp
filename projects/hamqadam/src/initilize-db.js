// ---------------------------------
// |     Database Initialization   |
// ---------------------------------
const mysql = require("mysql2/promise");
const bcrypt = require("bcrypt");
const {dbConfig} = require("./config.js");
const db = mysql.createPool(dbConfig);
// const {SALT_ROUNDS} = require("./config.js");
const fs = require("fs");
const path = require("path");

(async () => {
    try {
        console.log("Connecting to the MySQL database...");
        const connection = await db.getConnection();
        console.log("Successfully connected to the MySQL database.");
        connection.release();

        await createTablesFromFile();
        // await seedDatabase();
    } catch (err) {
        console.error("Error connecting to or initializing the database:", err.message);
        process.exit(1);
    }
})();

async function createTablesFromFile() {
    const filePath = path.join(__dirname, "../sql/schema.sql");
    const sql = fs.readFileSync(filePath, "utf-8");

    try {
        const statements = sql
            .split(";")
            .map(s => s.trim())
            .filter(s => s.length); // حذف خطوط خالی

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

    // Users
    const usersFilePath = path.join(__dirname, "../seed/users.json");
    const users = JSON.parse(fs.readFileSync(usersFilePath, "utf8"));
    for (const user of users) {
        const password_hash = await bcrypt.hash(user.password, 10);
        await db.query(`
      INSERT INTO users (username, password_hash, full_name, avatar_url, bio, role)
      VALUES (?, ?, ?, ?, ?, ?)`,
            [user.username, password_hash, user.full_name, user.avatar_url, user.bio, user.role]
        );
    }
    //
    // // پروژه‌ها
    // const projectIndex = JSON.parse(await fs.readFile('seed/projects.json', 'utf-8'));
    // for (const [projectId, filePath] of Object.entries(projectIndex)) {
    //     const project = JSON.parse(await fs.readFile(path.join('seed', filePath), 'utf-8'));
    //
    //     await db.query(`INSERT INTO projects (id, name, owner_id) VALUES (?, ?, ?)`, [
    //         project.id,
    //         project.name,
    //         project.owner_id
    //     ]);
    //
    //     for (const phase of project.phases) {
    //         await db.query(`
    //     INSERT INTO phases (id, project_id, title_fa, title_en, goal_fa, goal_en, duration, start_date, end_date)
    //     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    //             [
    //                 phase.id,
    //                 project.id,
    //                 phase.title_fa,
    //                 phase.title_en,
    //                 phase.goal_fa,
    //                 phase.goal_en,
    //                 phase.duration,
    //                 phase.start_date,
    //                 phase.end_date
    //             ]
    //         );
    //
    //         for (const feature of phase.features) {
    //             await db.query(`
    //       INSERT INTO features (phase_id, description_fa, description_en)
    //       VALUES (?, ?, ?)`,
    //                 [phase.id, feature.description_fa, feature.description_en]
    //             );
    //         }
    //
    //         for (const scenario of phase.scenarios) {
    //             await db.query(`
    //       INSERT INTO scenarios (phase_id, description_fa, description_en)
    //       VALUES (?, ?, ?)`,
    //                 [phase.id, scenario.description_fa, scenario.description_en]
    //             );
    //         }
    //
    //         for (const week of phase.weeks) {
    //             await db.query(`
    //       INSERT INTO weeks (phase_id, week_num, description_fa, description_en)
    //       VALUES (?, ?, ?, ?)`,
    //                 [phase.id, week.week_num, week.description_fa, week.description_en]
    //             );
    //         }
    //     }
    // }

    console.log('Seed complete.');
}

module.exports = db