// backend/controllers/team.controller.js
exports.updateAvatar = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: 'No file uploaded.'});
        const memberId = req.params.id;

        // بررسی دسترسی: فقط ادمین یا خود کاربر می‌تواند آواتار را تغییر دهد
        if (req.user.role !== 'admin') {
            const [memberRows] = await db.query('SELECT user_id FROM team_members WHERE id = ?', [memberId]);
            if (memberRows.length === 0) return res.status(404).json({ message: "Member not found." });
            if (memberRows[0].user_id !== req.user.db_id) {
                return res.status(403).json({ message: "Forbidden: You can only change your own avatar." });
            }
        }
        // مسیر فایل آپلود شده را به صورت نسبی برای کلاینت ارسال می‌کنیم
        const avatarUrl = `/uploads/${req.file.filename}`;
        await db.query(`UPDATE team_members SET avatar_url = ? WHERE id = ?`, [avatarUrl, memberId]);
        res.json({ message: "Avatar updated", avatarUrl });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
};

exports.confirmMembership = async (req, res) => {
    try {
        const memberId = req.params.id;
        const [memberRows] = await db.query('SELECT user_id FROM team_members WHERE id = ?', [memberId]);
        if (memberRows.length === 0) return res.status(404).json({ message: "Member not found" });

        // دسترسی: ادمین یا خود کاربر
        if (req.user.role !== 'admin' && memberRows[0].user_id !== req.user.db_id) {
            return res.status(403).json({ message: "Forbidden: You can only confirm your own role."});
        }

        const [result] = await db.query(`UPDATE team_members SET confirmed = 1 WHERE id = ?`, [memberId]);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Member not found" });
        res.json({ message: "Member confirmed" });
    } catch(err) {
        console.error("Confirmation error:", err);
        res.status(400).json({ error: err.message });
    }
};