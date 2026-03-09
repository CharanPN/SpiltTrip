import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

export default function AddExpense() {
  const { id: tripId } = useParams();
  const navigate       = useNavigate();
  const { user }       = useAuth();

  const [trip, setTrip]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]   = useState('');

  const [form, setForm] = useState({
    description:     '',
    amount:          '',
    paid_by:         '',
    date:            new Date().toISOString().split('T')[0],
    participant_ids: [],
  });

  useEffect(() => {
    api.getTrip(tripId)
      .then(t => {
        setTrip(t);
        // Default: current user pays, all members are participants
        setForm(f => ({
          ...f,
          paid_by:         user.id,
          participant_ids: t.members.map(m => m.id),
        }));
        setLoading(false);
      })
      .catch(() => navigate(`/trips/${tripId}`));
  }, [tripId, user.id, navigate]);

  const toggleParticipant = (memberId) => {
    setForm(f => ({
      ...f,
      participant_ids: f.participant_ids.includes(memberId)
        ? f.participant_ids.filter(id => id !== memberId)
        : [...f.participant_ids, memberId],
    }));
  };

  const selectAll  = () => setForm(f => ({ ...f, participant_ids: trip.members.map(m => m.id) }));
  const selectNone = () => setForm(f => ({ ...f, participant_ids: [] }));

  const submit = async (e) => {
    e.preventDefault();
    if (form.participant_ids.length === 0) { setError('Select at least one participant'); return; }
    setError(''); setSubmitting(true);
    try {
      await api.addExpense(tripId, {
        description:     form.description,
        amount:          parseFloat(form.amount),
        paid_by:         form.paid_by,
        date:            form.date || null,
        participant_ids: form.participant_ids,
      });
      navigate(`/trips/${tripId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <span className="spinner" style={{ width: 28, height: 28 }} />
    </div>
  );

  const shareAmount = form.amount && form.participant_ids.length > 0
    ? (parseFloat(form.amount) / form.participant_ids.length).toFixed(2)
    : null;

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: '36px 24px' }}>
      {/* Back link */}
      <Link
        to={`/trips/${tripId}`}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-sub)', fontSize: 14, marginBottom: 28 }}
      >
        ← {trip.trip_name}
      </Link>

      <h1 style={{ fontFamily: 'var(--font-h)', fontSize: 24, fontWeight: 700, marginBottom: 8, letterSpacing: '-0.02em' }}>
        Add expense
      </h1>
      <p style={{ color: 'var(--text-sub)', fontSize: 14, marginBottom: 32 }}>
        Record who paid and who's splitting the cost.
      </p>

      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        {error && <div className="alert alert-error">{error}</div>}

        {/* Description */}
        <div className="field">
          <label className="label">Description *</label>
          <input
            className="input"
            placeholder="e.g. Dinner at Café Madras"
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            required
          />
        </div>

        {/* Amount + Date row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div className="field">
            <label className="label">Amount (₹) *</label>
            <input
              className="input"
              type="number" min="0.01" step="0.01"
              placeholder="0.00"
              value={form.amount}
              onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
              required
            />
          </div>
          <div className="field">
            <label className="label">Date</label>
            <input
              className="input" type="date"
              value={form.date}
              onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
            />
          </div>
        </div>

        {/* Paid by */}
        <div className="field">
          <label className="label">Paid by *</label>
          <select
            className="input"
            value={form.paid_by}
            onChange={e => setForm(f => ({ ...f, paid_by: e.target.value }))}
            required
          >
            {trip.members.map(m => (
              <option key={m.id} value={m.id}>
                {m.name}{m.id === user.id ? ' (you)' : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Participants */}
        <div className="field">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <label className="label" style={{ margin: 0 }}>Split between *</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={selectAll}  style={{ fontSize: 12 }}>All</button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={selectNone} style={{ fontSize: 12 }}>None</button>
            </div>
          </div>

          <div style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid var(--border-md)',
            borderRadius: 10, overflow: 'hidden',
          }}>
            {trip.members.map((m, i) => {
              const checked = form.participant_ids.includes(m.id);
              return (
                <label key={m.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 16px', cursor: 'pointer',
                  borderBottom: i < trip.members.length - 1 ? '1px solid var(--border)' : 'none',
                  background: checked ? 'var(--amber-dim)' : 'transparent',
                  transition: 'background 0.15s',
                }}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleParticipant(m.id)}
                    style={{ accentColor: 'var(--amber)', width: 16, height: 16 }}
                  />
                  <div style={{
                    width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
                    background: checked ? 'var(--amber)' : 'rgba(255,255,255,0.08)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: 13,
                    color: checked ? '#0b1220' : 'var(--text-sub)',
                    transition: 'all 0.15s',
                  }}>
                    {m.name[0].toUpperCase()}
                  </div>
                  <span style={{ flex: 1, fontWeight: checked ? 600 : 400, fontSize: 14 }}>
                    {m.name}{m.id === user.id ? ' (you)' : ''}
                  </span>
                  {checked && shareAmount && (
                    <span style={{ fontSize: 13, color: 'var(--amber)', fontWeight: 600 }}>
                      ₹{shareAmount}
                    </span>
                  )}
                </label>
              );
            })}
          </div>

          {form.participant_ids.length > 0 && shareAmount && (
            <div style={{
              marginTop: 10, padding: '10px 14px',
              background: 'var(--amber-dim)', borderRadius: 8,
              fontSize: 13, color: 'var(--text-sub)',
              display: 'flex', justifyContent: 'space-between',
            }}>
              <span>
                {form.participant_ids.length} {form.participant_ids.length === 1 ? 'person' : 'people'} selected
              </span>
              <span>
                <strong style={{ color: 'var(--amber)' }}>₹{shareAmount}</strong> each
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
          <Link to={`/trips/${tripId}`} className="btn btn-outline" style={{ flex: 1, justifyContent: 'center' }}>
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" style={{ flex: 2, justifyContent: 'center' }} disabled={submitting}>
            {submitting
              ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Adding…</>
              : `Add ₹${form.amount || '0'} expense`}
          </button>
        </div>
      </form>
    </div>
  );
}
