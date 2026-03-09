require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initDB } = require('./database');

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api',      require('./routes/trips'));
app.use('/api',      require('./routes/expenses'));

app.get('/health', (_, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

app.use((err, req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 3001;

initDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`\n🚀  SplitTrip backend running on http://localhost:${PORT}\n`);
    });
  })
  .catch(err => {
    console.error('❌  Failed to connect to database:', err.message);
    process.exit(1);
  });
