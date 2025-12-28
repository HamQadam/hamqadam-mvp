// backend/controllers/user.controller.js (NEW FILE)
// --------------------------------------------------
// این کنترلر اطلاعات مورد نیاز برای داشبورد کاربر را فراهم می‌کند.

const db = require('../config/db');

exports.getDashboardData = async (req, res) => {
    try {
        const userId = req.user.db_id;
        const userRole = req.user.role;

        // 1. Fetch projects the user is a member of
        const [projects] = await db.query(
            `SELECT p.id, p.name, p.logo_url, p.theme FROM projects p
             JOIN team_members tm ON p.id = tm.project_id
             WHERE tm.user_id = ? AND p.status = 'active'`, [userId]
        );

        let newProjectRequests = [];
        let joinRequests = [];

        // 2. If user is an admin, fetch pending requests
        if (userRole === 'admin') {
            const [projReqs] = await db.query(
                "SELECT * FROM project_creation_requests WHERE status = 'pending' ORDER BY id DESC"
            );
            newProjectRequests = projReqs;

            const [joinReqs] = await db.query(
                `SELECT jr.id, jr.name, jr.contact, jr.skills, jr.status, p.name as project_name, p.id as project_id
                 FROM join_requests jr
                 JOIN projects p ON jr.project_id = p.id
                 WHERE jr.status = 'pending' ORDER BY jr.id DESC`
            );
            joinRequests = joinReqs;
        }

        res.json({
            user: req.user,
            projects,
            newProjectRequests,
            joinRequests
        });

    } catch (err) {
        console.error("Error fetching dashboard seed:", err);
        res.status(500).json({ message: "Failed to fetch dashboard seed." });
    }
};