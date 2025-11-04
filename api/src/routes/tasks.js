// api/src/routes/tasks.js
const express = require('express');
const router = express.Router();
const { db } = require('../db');
const auth = require('../middleware/auth');

// listar com filtro ?completed=true|false
router.get('/', auth, async (req, res) => {
  const userId = req.userId;
  const { completed } = req.query;
  let query = db('tasks').where({ user_id: userId }).orderBy('created_at', 'desc');
  if (completed === 'true') query = query.andWhere('completed', true);
  if (completed === 'false') query = query.andWhere('completed', false);
  const tasks = await query;
  res.json(tasks);
});

router.post('/', auth, async (req, res) => {
  const { title, description } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  const [id] = await db('tasks').insert({ title, description, user_id: req.userId });
  const task = await db('tasks').where({ id }).first();
  res.status(201).json(task);
});

router.get('/:id', auth, async (req, res) => {
  const { id } = req.params;
  const task = await db('tasks').where({ id, user_id: req.userId }).first();
  if (!task) return res.status(404).json({ error: 'Tarefa não encontrada' });
  res.json(task);
});

router.put('/:id', auth, async (req, res) => {
  const { id } = req.params;
  const payload = (({ title, description, completed }) => ({ title, description, completed }))(req.body);
  await db('tasks').where({ id, user_id: req.userId }).update(payload);
  const task = await db('tasks').where({ id, user_id: req.userId }).first();
  if (!task) return res.status(404).json({ error: 'Tarefa não encontrada' });
  res.json(task);
});

router.delete('/:id', auth, async (req, res) => {
  const { id } = req.params;
  const deleted = await db('tasks').where({ id, user_id: req.userId }).del();
  if (!deleted) return res.status(404).json({ error: 'Tarefa não encontrada' });
  res.json({ success: true });
});

module.exports = router;
