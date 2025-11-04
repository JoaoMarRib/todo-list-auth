// api/src/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { migrate } = require('./db');
const authRoutes = require('./routes/auth');
const tasksRoutes = require('./routes/tasks');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/tasks', tasksRoutes);

const PORT = process.env.PORT || 4000;

(async () => {
  await migrate();
  app.listen(PORT, () => console.log(`API rodando na porta ${PORT}`));
})();
