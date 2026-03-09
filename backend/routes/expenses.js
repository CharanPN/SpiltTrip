const express = require('express');
const { randomUUID } = require('crypto');
const { pool } = require('../database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

function calculateSettlements(balances) {
  const creditors = balances
    .filter(b => b.balance > 0.005)
    .map(b => ({ ...b }))
    .sort((a, b) => b.balance - a.balance);

  const debtors = balances
    .filter(b => b.balance < -0.005)
    .map(b => ({ ...b }))
    .sort((a, b) => a.balance - b.balance);

  const settlements = [];
  let i = 0, j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debt = -debtors[i].balance;
    const credit = creditors[j].balance;
    const amount = Math.min(debt, credit);
    const rounded = Math.round(amount * 100) / 100;

    if (rounded >= 0.01) {
      settlements.push({
        from: { id: debtors[i].userId, name: debtors[i].name },
        to:   { id: creditors[j].userId, name: creditors[j].name },
        amount: rounded,
      });
    }

    debtors[i].balance += amount;
    creditors[j].balance -= amount;

    if (Math.abs(debtors[i].balance) < 0.005) i++;
    if (Math.abs(creditors[j].balance) < 0.005) j++;
  }

  return settlements;
}

async function computeBalances(tripId) {
  const [members] = await pool.execute(`
    SELECT u.id, u.name FROM trip_members tm
    JOIN users u ON tm.user_id = u.id
    WHERE tm.trip_id = ?
  `, [tripId]);

  const [expenses] = await pool.execute(
    'SELECT * FROM expenses WHERE trip_id = ?', [tripId]
  );

  const map = {};
  members.forEach(m => { map[m.id] = { userId: m.id, name: m.name, paid: 0, owed: 0 }; });

  for (const exp of expenses) {
    if (map[exp.paid_by]) map[exp.paid_by].paid += parseFloat(exp.amount);

    const [participants] = await pool.execute(
      'SELECT user_id FROM expense_participants WHERE expense_id = ?', [exp.id]
    );
    if (participants.length > 0) {
      const share = parseFloat(exp.amount) / participants.length;
      participants.forEach(p => {
        if (map[p.user_id]) map[p.user_id].owed += share;
      });
    }
  }

  return Object.values(map).map(b => ({
    ...b,
    paid:    Math.round(b.paid  * 100) / 100,
    owed:    Math.round(b.owed  * 100) / 100,
    balance: Math.round((b.paid - b.owed) * 100) / 100,
  }));
}

router.get('/trips/:tripId/expenses', authMiddleware, async (req, res) => {
  const { tripId } = req.params;
  const userId = req.user.id;
  try {
    const [member] = await pool.execute(
      'SELECT 1 FROM trip_members WHERE trip_id = ? AND user_id = ?', [tripId, userId]
    );
    if (member.length === 0) return res.status(403).json({ error: 'Not a member of this trip' });

    const [expenses] = await pool.execute(`
      SELECT e.*, u.name AS paid_by_name
      FROM expenses e JOIN users u ON e.paid_by = u.id
      WHERE e.trip_id = ?
      ORDER BY e.created_at DESC
    `, [tripId]);

    const result = [];
    for (const exp of expenses) {
      const [participants] = await pool.execute(`
        SELECT u.id, u.name FROM expense_participants ep
        JOIN users u ON ep.user_id = u.id
        WHERE ep.expense_id = ?
      `, [exp.id]);
      result.push({ ...exp, participants });
    }

    const total = expenses.reduce((s, e) => s + parseFloat(e.amount), 0);
    res.json({ expenses: result, total: Math.round(total * 100) / 100 });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/trips/:tripId/expenses', authMiddleware, async (req, res) => {
  const { tripId } = req.params;
  const { amount, paid_by, description, date, participant_ids } = req.body;
  const userId = req.user.id;

  if (!amount || !paid_by || !description?.trim())
    return res.status(400).json({ error: 'Amount, paid by, and description are required' });
  if (!participant_ids || participant_ids.length === 0)
    return res.status(400).json({ error: 'Select at least one participant' });
  if (parseFloat(amount) <= 0)
    return res.status(400).json({ error: 'Amount must be greater than 0' });

  try {
    const [member] = await pool.execute(
      'SELECT 1 FROM trip_members WHERE trip_id = ? AND user_id = ?', [tripId, userId]
    );
    if (member.length === 0) return res.status(403).json({ error: 'Not a member of this trip' });

    const expenseId = randomUUID();
    await pool.execute(
      'INSERT INTO expenses (id, trip_id, paid_by, amount, description, date) VALUES (?, ?, ?, ?, ?, ?)',
      [expenseId, tripId, paid_by, parseFloat(amount), description.trim(), date || null]
    );

    for (const pid of participant_ids) {
      await pool.execute(
        'INSERT INTO expense_participants (id, expense_id, user_id) VALUES (?, ?, ?)',
        [randomUUID(), expenseId, pid]
      );
    }

    res.status(201).json({ id: expenseId, message: 'Expense added successfully' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/trips/:tripId/expenses/:expenseId', authMiddleware, async (req, res) => {
  const { tripId, expenseId } = req.params;
  const userId = req.user.id;
  try {
    const [expRows] = await pool.execute(
      'SELECT * FROM expenses WHERE id = ? AND trip_id = ?', [expenseId, tripId]
    );
    if (expRows.length === 0) return res.status(404).json({ error: 'Expense not found' });

    const [tripRows] = await pool.execute(
      'SELECT created_by FROM trips WHERE id = ?', [tripId]
    );
    if (expRows[0].paid_by !== userId && tripRows[0].created_by !== userId)
      return res.status(403).json({ error: 'Only the payer or trip admin can delete this expense' });

    await pool.execute('DELETE FROM expenses WHERE id = ?', [expenseId]);
    res.json({ message: 'Expense deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/trips/:tripId/settlements', authMiddleware, async (req, res) => {
  const { tripId } = req.params;
  const userId = req.user.id;
  try {
    const [member] = await pool.execute(
      'SELECT 1 FROM trip_members WHERE trip_id = ? AND user_id = ?', [tripId, userId]
    );
    if (member.length === 0) return res.status(403).json({ error: 'Not a member' });

    const balances = await computeBalances(tripId);
    const settlements = calculateSettlements(balances.map(b => ({ ...b })));

    const [totRow] = await pool.execute(
      'SELECT COALESCE(SUM(amount), 0) AS total FROM expenses WHERE trip_id = ?', [tripId]
    );

    res.json({
      balances,
      settlements,
      totalExpenses: Math.round(parseFloat(totRow[0].total) * 100) / 100,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;