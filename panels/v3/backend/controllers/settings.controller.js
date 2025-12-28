// backend/controllers/settings.controller.js
exports.updateActivePhase = async (req, res) => {
    try {
        const { phaseId } = req.body;
        await db.query("UPDATE settings SET value = ? WHERE `key` = 'activePhaseId'", [phaseId]);
        res.json({ message: "Active phase updated" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};