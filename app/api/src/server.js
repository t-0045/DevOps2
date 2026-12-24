const express = require('express');
const cors = require('cors');
const { pool, initialize } = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.get('/api/tasks', async (_req, res) => {
  try {
    const result = await pool.query('SELECT * FROM tasks ORDER BY id DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('GET /api/tasks failed:', error.message);
    res.status(500).json({ error: 'Could not load tasks' });
  }
});

app.post('/api/tasks', async (req, res) => {
  const title = String(req.body.title || '').trim();
  const description = String(req.body.description || '').trim();
  if (!title) return res.status(400).json({ error: 'title is required' });
  try {
    const result = await pool.query(
      'INSERT INTO tasks (title, description) VALUES ($1, $2) RETURNING *',
      [title, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('POST /api/tasks failed:', error.message);
    res.status(500).json({ error: 'Could not create task' });
  }
});

app.patch('/api/tasks/:id', async (req, res) => {
  const status = req.body.status;
  if (!['open', 'done'].includes(status)) {
    return res.status(400).json({ error: 'status must be open or done' });
  }
  try {
    const result = await pool.query(
      'UPDATE tasks SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    if (!result.rowCount) return res.status(404).json({ error: 'Task not found' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('PATCH /api/tasks failed:', error.message);
    res.status(500).json({ error: 'Could not update task' });
  }
});

const port = Number(process.env.PORT || 3000);
initialize()
  .then(() => app.listen(port, '0.0.0.0', () => console.log(`API listening on ${port}`)))
  .catch(error => {
    console.error('Database initialization failed:', error);
    process.exit(1);
  });
