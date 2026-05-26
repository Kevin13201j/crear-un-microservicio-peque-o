const pool = require('../config/db');

// Create a new task.
const createTask = async (req, res) => {
  try {
    const { title, description, status } = req.body;

    if (!title || !status) {
      return res.status(400).json({ message: 'Title and status are required' });
    }

    const [result] = await pool.query(
      'INSERT INTO tasks (title, description, status) VALUES (?, ?, ?)',
      [title, description || null, status]
    );

    res.status(201).json({
      id: result.insertId,
      title,
      description: description || null,
      status
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating task', error: error.message });
  }
};

// Return all tasks ordered by newest first.
const getTasks = async (req, res) => {
  try {
    const [tasks] = await pool.query('SELECT * FROM tasks ORDER BY created_at DESC');
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Error listing tasks', error: error.message });
  }
};

// Find one task by ID.
const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;
    const [tasks] = await pool.query('SELECT * FROM tasks WHERE id = ?', [id]);

    if (tasks.length === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json(tasks[0]);
  } catch (error) {
    res.status(500).json({ message: 'Error finding task', error: error.message });
  }
};

// Update a task by ID.
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status } = req.body;

    if (!title || !status) {
      return res.status(400).json({ message: 'Title and status are required' });
    }

    const [result] = await pool.query(
      'UPDATE tasks SET title = ?, description = ?, status = ? WHERE id = ?',
      [title, description || null, status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({
      id: Number(id),
      title,
      description: description || null,
      status
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating task', error: error.message });
  }
};

// Delete a task by ID.
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM tasks WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting task', error: error.message });
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask
};
