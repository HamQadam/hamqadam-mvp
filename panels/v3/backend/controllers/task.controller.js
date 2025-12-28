// backend/controllers/task.controller.js
// Contains all business logic for tasks.

const db = require('../config/db'); // Import database pool

exports.createTask = async (req, res) => {
    try {
        const { title, description, assignee_id, team, phaseId } = req.body;
        const newTaskId = `t${Date.now()}`;
        const creator_id = req.user.db_id; // From authenticateToken middleware
        const sql = `INSERT INTO tasks (id, title, description, assignee_id, team, phase_id, status, creator_id) VALUES (?, ?, ?, ?, ?, ?, 'todo', ?)`;
        await db.query(sql, [newTaskId, title, description, assignee_id || null, team, phaseId, creator_id]);
        res.status(201).json({ message: "Task created successfully" });
    } catch (err) {
        console.error("Error creating task:", err);
        res.status(400).json({ error: err.message });
    }
};

exports.updateTask = async (req, res) => {
    try {
        const { title, description, assignee_id, status } = req.body;
        const taskId = req.params.id;

        // Authorization check
        if (req.user.role !== 'admin') {
            const [taskRows] = await db.query(`SELECT t.creator_id, tm.user_id as assignee_user_id FROM tasks t LEFT JOIN team_members tm ON t.assignee_id = tm.id WHERE t.id = ?`, [taskId]);
            if (taskRows.length === 0) return res.status(404).json({ message: "Task not found." });
            const task = taskRows[0];
            const isAssignee = task.assignee_user_id && task.assignee_user_id === req.user.db_id;
            const isCreator = task.creator_id && task.creator_id === req.user.db_id;
            if (!isAssignee && !isCreator) {
                return res.status(403).json({ message: "Forbidden: You can only edit your own tasks or tasks assigned to you." });
            }
        }

        const sql = `UPDATE tasks SET title = ?, description = ?, assignee_id = ?, status = ? WHERE id = ?`;
        await db.query(sql, [title, description, assignee_id || null, status, taskId]);
        res.json({ message: "Task updated successfully" });
    } catch (err) {
        console.error("Error updating task:", err);
        res.status(500).json({ error: err.message });
    }
};

exports.updateTaskStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const taskId = req.params.id;

        // Authorization logic (can be extracted to a separate function)
        if (req.user.role !== 'admin') {
            const [taskRows] = await db.query(`SELECT t.creator_id, tm.user_id as assignee_user_id FROM tasks t LEFT JOIN team_members tm ON t.assignee_id = tm.id WHERE t.id = ?`, [taskId]);
            if (taskRows.length === 0) return res.status(404).json({ message: "Task not found." });
            const task = taskRows[0];
            const isAssignee = task.assignee_user_id && task.assignee_user_id === req.user.db_id;
            const isCreator = task.creator_id && task.creator_id === req.user.db_id;
            if (!isAssignee && !isCreator) {
                return res.status(403).json({ message: "Forbidden: You can only change status of your own tasks or tasks assigned to you." });
            }
        }

        const [result] = await db.query(`UPDATE tasks SET status = ? WHERE id = ?`, [status, taskId]);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Task not found" });
        res.json({ message: "Task status updated" });
    } catch (err) {
        console.error("Error updating task status:", err);
        res.status(500).json({ error: err.message });
    }
};
