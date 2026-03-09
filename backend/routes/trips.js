const express = require('express');
const { randomUUID } = require('crypto');
const { pool } = require('../database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

function generateTripCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 7; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

async function getUniqueCode() {
  for (let i = 0; i < 15; i++) {
    const code = generateTripCode();
    const [rows] = await pool.execute('SELECT id FROM trips WHERE trip_code = ?', [code]);
    if (rows.length === 0) return code;
  }
  throw new Error('Could not generate unique trip code');
}

// Create trip
router.post('/trips', authMiddleware, async (req, res) => {
  const { trip_name, description } = req.body;
  const userId = req.user.id;
  if (!trip_name?.trim()) return res.status(400).json({ error: 'Trip name is required' });
  try {
    const tripId = randomUUID();
    const trip_code = await getUniqueCode();
    await pool.execute(
      'INSERT INTO trips (id, trip_name, description, trip_code, created_by) VALUES (?, ?, ?, ?, ?)',
      [tripId, trip_name.trim(), description?.trim() || null, trip_code, userId]
    );
    await pool.execute(
      'INSERT INTO trip_members (id, trip_id, user_id) VALUES (?, ?, ?)',
      [randomUUID(), tripId, userId]
    );
    res.status(201).json({ id: tripId, trip_name: trip_name.trim(), description, trip_code, created_by: userId });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get user's trips
router.get('/trips', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  try {
    const [trips] = await pool.execute(`
      SELECT 
        t.id, t.trip_name, t.description, t.trip_code, t.created_by, t.created_at,
        u.name AS creator_name,
        (SELECT COUNT(*) FROM trip_members WHERE trip_id = t.id) AS member_count,
        (SELECT COALESCE(SUM(amount), 0) FROM expenses WHERE trip_id = t.id) AS total_expenses
      FROM trips t
      JOIN trip_members tm ON t.id = tm.trip_id
      JOIN users u ON t.created_by = u.id
      WHERE tm.user_id = ?
      ORDER BY t.created_at DESC
    `, [userId]);
    res.json(trips);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get single trip details
router.get('/trips/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  try {
    const [membership] = await pool.execute(
      'SELECT 1 FROM trip_members WHERE trip_id = ? AND user_id = ?', [id, userId]
    );
    if (membership.length === 0) return res.status(403).json({ error: 'Not a member of this trip' });

    const [tripRows] = await pool.execute(
      'SELECT t.*, u.name AS creator_name FROM trips t JOIN users u ON t.created_by = u.id WHERE t.id = ?', [id]
    );
    if (tripRows.length === 0) return res.status(404).json({ error: 'Trip not found' });
    const trip = tripRows[0];

    const [members] = await pool.execute(`
      SELECT u.id, u.name, u.email, tm.joined_at
      FROM trip_members tm JOIN users u ON tm.user_id = u.id
      WHERE tm.trip_id = ? ORDER BY tm.joined_at
    `, [id]);

    res.json({ ...trip, members, isAdmin: trip.created_by === userId });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Join trip by code
router.post('/trips/join', authMiddleware, async (req, res) => {
  const { trip_code } = req.body;
  const userId = req.user.id;
  if (!trip_code?.trim()) return res.status(400).json({ error: 'Trip code is required' });
  try {
    const [tripRows] = await pool.execute(
      'SELECT * FROM trips WHERE trip_code = ?', [trip_code.trim().toUpperCase()]
    );
    if (tripRows.length === 0) return res.status(404).json({ error: 'Invalid trip code — no trip found' });
    const trip = tripRows[0];

    const [already] = await pool.execute(
      'SELECT 1 FROM trip_members WHERE trip_id = ? AND user_id = ?', [trip.id, userId]
    );
    if (already.length > 0) return res.status(409).json({ error: 'You are already a member of this trip' });

    await pool.execute(
      'INSERT INTO trip_members (id, trip_id, user_id) VALUES (?, ?, ?)', [randomUUID(), trip.id, userId]
    );
    res.json({ message: 'Joined successfully', trip: { id: trip.id, trip_name: trip.trip_name } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Delete trip (admin only)
router.delete('/trips/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  try {
    const [tripRows] = await pool.execute('SELECT * FROM trips WHERE id = ?', [id]);
    if (tripRows.length === 0) return res.status(404).json({ error: 'Trip not found' });
    if (tripRows[0].created_by !== userId) return res.status(403).json({ error: 'Only the trip admin can delete this trip' });
    await pool.execute('DELETE FROM trips WHERE id = ?', [id]);
    res.json({ message: 'Trip deleted successfully' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
