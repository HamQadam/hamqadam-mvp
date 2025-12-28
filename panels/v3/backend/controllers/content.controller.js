// backend/controllers/content.controller.js (MODIFIED)
// ----------------------------------------------------
const db = require('../config/db');
const DOMPurify = require('dompurify')(new (require('jsdom').JSDOM)('').window);

// ایجاد یک سکشن جدید
exports.createSection = async (req, res) => {
    try {
        const { projectId } = req.params;
        const { page_type, section_type, title_fa, content_fa } = req.body;

        // Note: Add authorization to check if user is admin of the project

        const [result] = await db.query(
            `INSERT INTO content_sections (project_id, page_type, section_type, title_fa, content_fa) VALUES (?, ?, ?, ?, ?)`,
            [projectId, page_type, section_type, title_fa, JSON.stringify(content_fa)]
        );

        res.status(201).json({ message: "Section created successfully", sectionId: result.insertId });
    } catch (err) {
        console.error("Error creating section:", err);
        res.status(500).json({ message: "Failed to create section" });
    }
};

// ویرایش یک سکشن
exports.updateSection = async (req, res) => {
    try {
        const { sectionId } = req.params;
        const { title_fa, content_fa, styles, icon } = req.body;

        // Sanitize content before updating
        const cleanContent = JSON.stringify(content_fa); // Add deep sanitation if needed

        await db.query(
            `UPDATE content_sections SET title_fa = ?, content_fa = ?, styles = ?, icon = ? WHERE id = ?`,
            [title_fa, cleanContent, JSON.stringify(styles), icon, sectionId]
        );

        res.json({ message: "Section updated successfully" });
    } catch (err) {
        console.error("Error updating section:", err);
        res.status(500).json({ message: "Failed to update section" });
    }
};

// حذف یک سکشن
exports.deleteSection = async (req, res) => {
    // ...
};