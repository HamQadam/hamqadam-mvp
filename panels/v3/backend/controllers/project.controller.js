// backend/controllers/project.controller.js (NEW FILE)
// ------------------------------------------
// این کنترلر مسئول تمام منطق مربوط به پروژه‌ها است.

const db = require('../config/db');

// گرفتن لیست تمام پروژه‌های فعال برای نمایش در صفحه اصلی
exports.getAllActiveProjects = async (req, res) => {
    try {
        const [projects] = await db.query(
            "SELECT id, name, tagline, logo_url, theme FROM projects WHERE status = 'active'"
        );
        res.json(projects);
    } catch (err) {
        console.error("Error fetching active projects:", err);
        res.status(500).json({ message: "Failed to fetch projects." });
    }
};

// گرفتن داده‌های عمومی یک پروژه خاص (برای صفحه پروپوزال)
exports.getPublicProjectData = async (req, res) => {
    try {
        const { projectId } = req.params;
        const [projectRows] = await db.query("SELECT * FROM projects WHERE id = ? AND status = 'active'", [projectId]);
        if (projectRows.length === 0) {
            return res.status(404).json({ message: "Project not found or not active." });
        }

        const project = projectRows[0];

        // خواندن سکشن‌های داینامیک پروپوزال
        const [sections] = await db.query(
            "SELECT * FROM content_sections WHERE project_id = ? AND page_type = 'proposal' ORDER BY section_order ASC",
            [projectId]
        );

        // خواندن اعضای تایید شده تیم
        const [team] = await db.query(
            `SELECT tm.id, tm.name, tm.avatar_url, GROUP_CONCAT(r.title) as roles
             FROM team_members tm
             LEFT JOIN roles r ON tm.id = r.member_id
             WHERE tm.project_id = ? AND tm.confirmed = true
             GROUP BY tm.id`,
            [projectId]
        );

        res.json({ project, sections, team });

    } catch (err) {
        console.error(`Error fetching public data for project ${req.params.projectId}:`, err);
        res.status(500).json({ message: "Failed to fetch project seed." });
    }
};

// دریافت تمام داده‌های یک پروژه برای کاربر لاگین کرده
exports.getProjectDashboardData = async (req, res) => {
    // This would be similar to the old getAppData, but filtered by projectId
    // and with an access control check to ensure req.user is a member of projectId.
    // ... Implementation left for brevity but follows the same logic as getAppData.
    res.json({ message: `Dashboard data for project ${req.params.projectId}` });
};