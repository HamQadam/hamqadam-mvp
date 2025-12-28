// backend/controllers/mainData.controller.js
// این کنترلر مسئول جمع‌آوری و ارسال تمام داده‌های مورد نیاز اپلیکیشن در یک درخواست است.
exports.getAppData = async (req, res) => {
    try {
        const lang = req.query.lang || 'fa';

        // اجرای همزمان تمام کوئری‌ها برای بهبود پرفورمنس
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
            db.query(`SELECT member_id, description FROM responsibilities WHERE lang = ?`, [lang]),
            db.query("SELECT * FROM tasks"),
            db.query("SELECT * FROM phases ORDER BY start_date ASC"),
            db.query("SELECT * FROM features"),
            db.query("SELECT * FROM scenarios"),
            db.query("SELECT * FROM weeks"),
            // فقط در صورتی که کاربر ادمین باشد، درخواست‌های عضویت ارسال می‌شود
            req.user.role === 'admin' ? db.query("SELECT * FROM join_requests") : Promise.resolve([[]]),
            db.query("SELECT * FROM app_content")
        ]);

        // پردازش و ترکیب داده‌ها
        const content = { fa: {}, en: {} };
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
                fa: dbWeeks.filter(w => w.phase_id === phase.id).sort((a,b) => a.week_num - b.week_num).map(w => ({num: w.week_num, desc: w.description_fa})),
                en: dbWeeks.filter(w => w.phase_id === phase.id).sort((a,b) => a.week_num - b.week_num).map(w => ({num: w.week_num, desc: w.description_en}))
            }
        }));

        const data = {
            user: { username: req.user.username, id: req.user.db_id, role: req.user.role },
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
};