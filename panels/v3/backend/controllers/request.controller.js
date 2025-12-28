// backend/controllers/request.controller.js (NEW FILE)
// -----------------------------------------------------
// این کنترلر درخواست‌های ثبت پروژه جدید را مدیریت می‌کند.
const db = require('../config/db');

exports.submitNewProjectRequest = async (req, res) => {
    try {
        const { project_name, tagline, vision, contact } = req.body;
        await db.query(
            "INSERT INTO project_creation_requests (project_name, tagline, vision, contact_info) VALUES (?, ?, ?, ?)",
            [project_name, tagline, vision, contact]
        );
        res.status(201).json({ message: "Project creation request submitted successfully." });
    } catch (err) {
        console.error("Error submitting new project request:", err);
        res.status(500).json({ message: "Failed to submit request." });
    }
};

exports.approveProjectRequest = async (req, res) => {
    const dbConnection = await db.getConnection();
    try {
        await dbConnection.beginTransaction();
        const { requestId } = req.params;
        const { projectId, theme } = req.body; // Admin can set the ID and theme

        const [reqRows] = await dbConnection.query("SELECT * FROM project_creation_requests WHERE id = ?", [requestId]);
        if (reqRows.length === 0) {
            return res.status(404).json({ message: "Request not found." });
        }
        const request = reqRows[0];

        // TODO: Get creator user from contact info or a dedicated field later
        // For now, the global admin (req.user) becomes the project creator
        await dbConnection.query(
            `INSERT INTO projects (id, name, tagline, theme, status, created_by) VALUES (?, ?, ?, ?, 'active', ?)`,
            [projectId, request.project_name, request.tagline, theme, req.user.db_id]
        );

        // Update the request status to 'approved'
        await dbConnection.query("UPDATE project_creation_requests SET status = 'approved' WHERE id = ?", [requestId]);

        await dbConnection.commit();
        res.json({ message: "Project approved and created successfully." });

    } catch (err) {
        await dbConnection.rollback();
        console.error("Error approving project:", err);
        res.status(500).json({ message: "Failed to approve project." });
    } finally {
        dbConnection.release();
    }
};