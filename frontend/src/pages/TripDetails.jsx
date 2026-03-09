import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

// ── Expenses Tab ──────────────────────────────────────────────────────────────
function ExpensesTab({ tripId, members, currentUserId, isAdmin }) {
  const [data, setData]   = useState({ expenses: [], total: 0 });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const d = await api.getExpenses(tripId);
      setData(d);
    } catch {}
    finally { setLoading(false); }
  }, [tripId]);

  useEffect(() => { load(); }, [load]);

  const del = async (expenseId) => {
    if (!confirm('Delete this expense?')) return;
    try {
      await api.deleteExpense(tripId, expenseId);
      load();
    } catch (err) { alert(err.message); }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><span className="spinner" /></div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <span style={{ fontSize: 13, color: 'var(--text-sub)' }}>
            {data.expenses.length} expense{data.expenses.length !== 1 ? 's' : ''}
          </span>
          {data.total > 0 && (
            <span style={{ marginLeft: 12, fontWeight: 700, color: 'var(--amber)', fontSize: 15 }}>
              Total: ₹{data.total.toLocaleString()}
            </span>
          )}
        </div>
        <Link to={`/trips/${tripId}/add-expense`} className="btn btn-primary btn-sm">
          + Add expense
        </Link>
      </div>

      {data.expenses.length === 0 ? (
        <div className="empty-state">
          <div className="icon">🧾</div>
          <h3>No expenses yet</h3>
          <p style={{ fontSize: 14 }}>Add the first expense to get started.</p>
          <Link to={`/trips/${tripId}/add-expense`} className="btn btn-primary" style={{ marginTop: 16 }}>
            Add first expense
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {data.expenses.map(exp => {
            const canDelete = exp.paid_by === currentUserId || isAdmin;
            const shareAmt  = (exp.amount / (exp.participants?.length || 1));
            return (
              <div key={exp.id} className="card" style={{ padding: '16px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 600, fontSize: 15 }}>{exp.description}</span>
                      <span className="badge badge-amber">₹{exp.amount.toLocaleString()}</span>
                    </div>
                    <div style={{ marginTop: 6, fontSize: 13, color: 'var(--text-sub)', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                      <span>Paid by <strong style={{ color: 'var(--text)' }}>{exp.paid_by_name}</strong></span>
                      <span>
                        Split between{' '}
                        <strong style={{ color: 'var(--text)' }}>
                          {exp.participants?.length} {exp.participants?.length === 1 ? 'person' : 'people'}
                        </strong>
                        {' '}(₹{shareAmt.toFixed(2)} each)
                      </span>
                      {exp.date && <span>{exp.date}</span>}
                    </div>
                    {exp.participants && exp.participants.length > 0 && (
                      <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {exp.participants.map(p => (
                          <span key={p.id} className="badge badge-gray" style={{ fontSize: 11 }}>{p.name}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  {canDelete && (
                    <button className="btn btn-danger btn-sm" onClick={() => del(exp.id)} title="Delete expense">
                      🗑
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Balances Tab ──────────────────────────────────────────────────────────────
function BalancesTab({ tripId }) {
  const [data, setData]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getSettlements(tripId)
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [tripId]);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><span className="spinner" /></div>;
  if (!data)   return <div className="alert alert-error">Failed to load balances.</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {data.balances.map(b => (
        <div key={b.userId} className="card" style={{ padding: '16px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'var(--amber-dim)', border: '1px solid var(--amber-ring)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-h)', fontWeight: 700, fontSize: 14, color: 'var(--amber)',
              }}>
                {b.name[0].toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{b.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-sub)', marginTop: 2 }}>
                  Paid ₹{b.paid.toLocaleString()} · Owed ₹{b.owed.toLocaleString()}
                </div>
              </div>
            </div>
            <div>
              {Math.abs(b.balance) < 0.01 ? (
                <span className="badge badge-gray">Settled ✓</span>
              ) : b.balance > 0 ? (
                <span className="badge badge-green">+₹{b.balance.toLocaleString()} to receive</span>
              ) : (
                <span className="badge badge-red">−₹{Math.abs(b.balance).toLocaleString()} owes</span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Settlement Tab ─────────────────────────────────────────────────────────────
function SettlementTab({ tripId }) {
  const [data, setData]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getSettlements(tripId)
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [tripId]);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><span className="spinner" /></div>;
  if (!data)   return <div className="alert alert-error">Failed to load settlements.</div>;

  const allSettled = data.settlements.length === 0;

  return (
    <div>
      <div className="card" style={{ marginBottom: 20, padding: '16px 24px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-dim)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>Total trip expenses</div>
          <div style={{ fontFamily: 'var(--font-h)', fontSize: 26, fontWeight: 800, color: 'var(--amber)' }}>
            ₹{data.totalExpenses.toLocaleString()}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 11, color: 'var(--text-dim)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>Transactions needed</div>
          <div style={{ fontFamily: 'var(--font-h)', fontSize: 26, fontWeight: 800 }}>
            {data.settlements.length}
          </div>
        </div>
      </div>

      {allSettled ? (
        <div className="empty-state card" style={{ background: 'var(--success-bg)', border: '1px solid rgba(16,185,129,0.2)' }}>
          <div className="icon" style={{ opacity: 1 }}>✅</div>
          <h3 style={{ color: 'var(--success)' }}>All settled up!</h3>
          <p style={{ fontSize: 14 }}>Everyone is even — no payments needed.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {data.settlements.map((s, i) => (
            <div key={i} className="card" style={{
              padding: '20px 24px',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              flexWrap: 'wrap', gap: 12,
              borderLeft: '3px solid var(--amber)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div style={{
                  background: 'var(--danger-bg)', color: 'var(--danger)',
                  borderRadius: 8, padding: '6px 14px', fontWeight: 700, fontSize: 14,
                }}>
                  {s.from.name}
                </div>
                <div style={{ fontSize: 20, color: 'var(--amber)', fontWeight: 700 }}>→</div>
                <div style={{
                  background: 'var(--success-bg)', color: 'var(--success)',
                  borderRadius: 8, padding: '6px 14px', fontWeight: 700, fontSize: 14,
                }}>
                  {s.to.name}
                </div>
              </div>
              <div style={{
                fontFamily: 'var(--font-h)', fontSize: 22, fontWeight: 800, color: 'var(--text)',
              }}>
                ₹{s.amount.toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main TripDetails ──────────────────────────────────────────────────────────
export default function TripDetails() {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const { user }  = useAuth();
  const [trip, setTrip]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab]     = useState('expenses');

  useEffect(() => {
    api.getTrip(id)
      .then(t => { setTrip(t); setLoading(false); })
      .catch(() => { navigate('/dashboard'); });
  }, [id, navigate]);

  const deleteTrip = async () => {
    if (!confirm(`Delete "${trip.trip_name}"? This cannot be undone.`)) return;
    try {
      await api.deleteTrip(id);
      navigate('/dashboard');
    } catch (err) { alert(err.message); }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <span className="spinner" style={{ width: 28, height: 28 }} />
    </div>
  );

  return (
    <div className="page fade-up">
      {/* Trip header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
        marginBottom: 28, gap: 16, flexWrap: 'wrap',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
            <h1 style={{ fontFamily: 'var(--font-h)', fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em' }}>
              {trip.trip_name}
            </h1>
            {trip.isAdmin && <span className="badge badge-amber">Admin</span>}
          </div>
          {trip.description && (
            <p style={{ color: 'var(--text-sub)', fontSize: 14, marginBottom: 8 }}>{trip.description}</p>
          )}
          <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--text-sub)', flexWrap: 'wrap' }}>
            <span>{trip.members.length} members</span>
            {trip.isAdmin && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                Code:&nbsp;
                <span className="mono badge badge-amber">{trip.trip_code}</span>
                <button
                  className="btn btn-ghost"
                  style={{ padding: '2px 6px', fontSize: 12 }}
                  onClick={() => navigator.clipboard.writeText(trip.trip_code)}
                  title="Copy code"
                >
                  📋
                </button>
              </span>
            )}
          </div>
        </div>
        {trip.isAdmin && (
          <button className="btn btn-danger btn-sm" onClick={deleteTrip}>
            🗑 Delete trip
          </button>
        )}
      </div>

      {/* Members bar */}
      <div className="card" style={{ padding: '14px 20px', marginBottom: 24, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: 12, color: 'var(--text-dim)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', marginRight: 4 }}>Members</span>
        {trip.members.map(m => (
          <div key={m.id} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: m.id === user.id ? 'var(--amber-dim)' : 'rgba(255,255,255,0.05)',
            border: `1px solid ${m.id === user.id ? 'var(--amber-ring)' : 'var(--border)'}`,
            borderRadius: 20, padding: '4px 12px', fontSize: 13,
            color: m.id === user.id ? 'var(--amber)' : 'var(--text-sub)',
          }}>
            <span style={{ fontWeight: 700, fontSize: 12 }}>{m.name[0].toUpperCase()}</span>
            {m.name}{m.id === user.id ? ' (you)' : ''}
            {trip.created_by === m.id && <span style={{ fontSize: 10, opacity: 0.7 }}>★</span>}
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="tabs">
        {[
          { key: 'expenses',   label: '🧾 Expenses'  },
          { key: 'balances',   label: '⚖️ Balances'  },
          { key: 'settlement', label: '✅ Settlement' },
        ].map(t => (
          <button key={t.key} className={`tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'expenses'   && <ExpensesTab   tripId={id} members={trip.members} currentUserId={user.id} isAdmin={trip.isAdmin} />}
      {tab === 'balances'   && <BalancesTab   tripId={id} />}
      {tab === 'settlement' && <SettlementTab tripId={id} />}
    </div>
  );
}
