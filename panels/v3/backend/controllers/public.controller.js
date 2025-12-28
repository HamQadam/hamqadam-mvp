// backend/controllers/public.controller.js
// این کنترلر داده‌های عمومی مورد نیاز برای صفحات قبل از لاگین را فراهم می‌کند.
exports.getPublicData = async (req, res) => {
    try {
        const [dbContent] = await db.query("SELECT * FROM app_content WHERE content_key IN ('appName', 'appDescription', 'proposal_vision_title', 'proposal_vision_text', 'proposal_mission_title', 'proposal_mission_text')");
        // ... (منطق مشابه برای خواندن سایر داده‌های عمومی مثل تیم) ...
        const content = { fa: {}, en: {} };
        dbContent.forEach(item => {
            content[item.lang][item.content_key] = item.value;
        });

        // همچنین می‌توان لیست اعضای تیم را به صورت عمومی نمایش داد
        const [teamMembers] = await db.query("SELECT id, name, avatar_url FROM team_members WHERE confirmed = true");
        const [roles] = await db.query("SELECT * FROM roles");

        teamMembers.forEach(member => {
            member.roles = roles.filter(role => role.member_id === member.id);
        });


        res.json({ content, team: teamMembers });
    } catch (err) {
        console.error("Error fetching public seed:", err);
        res.status(500).json({ error: "Failed to fetch public seed." });
    }
};