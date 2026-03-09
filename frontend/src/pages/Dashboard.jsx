import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

function CreateTripModal({ onClose, onCreated }) {
  const [form, setForm]   = useState({ trip_name: '', description: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone]   = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const trip = await api.createTrip(form);
      setDone(trip);
      onCreated();
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        {done ? (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>🎉</div>
            <h2 style={{ fontFamily: 'var(--font-h)', fontSize: 22, marginBottom: 8 }}>Trip created!</h2>
            <p style={{ color: 'var(--text-sub)', marginBottom: 24, fontSize: 14 }}>
              Share this code with your group so they can join:
            </p>
            <div style={{
              background: 'var(--amber-dim)', border: '2px solid var(--amber-ring)',
              borderRadius: 12, padding: '18px 24px', marginBottom: 24,
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
            }}>
              <span className="mono" style={{ color: 'var(--amber)', fontSize: 28, fontWeight: 800, letterSpacing: '0.15em' }}>
                {done.trip_code}
              </span>
              <button className="btn btn-outline btn-sm" onClick={() => navigator.clipboard.writeText(done.trip_code)}>
                Copy
              </button>
            </div>
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ fontFamily: 'var(--font-h)', fontSize: 20, fontWeight: 700 }}>Create a trip</h2>
              <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
            </div>
            {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
            <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div className="field">
                <label className="label">Trip name *</label>
                <input className="input" placeholder="Goa Trip 2025"
                  value={form.trip_name} onChange={e => setForm(f => ({ ...f, trip_name: e.target.value }))} required />
              </div>
              <div className="field">
                <label className="label">Description</label>
                <input className="input" placeholder="3-day road trip with college friends"
                  value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                <button type="button" className="btn btn-outline" style={{ flex: 1, justifyContent: 'center' }} onClick={onClose}>Cancel</button>
                <button type="submit"  className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} disabled={loading}>
                  {loading ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Creating…</> : 'Create trip'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

function JoinTripModal({ onClose, onJoined }) {
  const [code, setCode]   = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res = await api.joinTrip({ trip_code: code });
      onJoined();
      onClose();
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontFamily: 'var(--font-h)', fontSize: 20, fontWeight: 700 }}>Join a trip</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <p style={{ color: 'var(--text-sub)', fontSize: 14, marginBottom: 20 }}>
          Ask your group admin for the 7-character trip code.
        </p>
        {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="field">
            <label className="label">Trip code</label>
            <input className="input mono" placeholder="e.g. GX4MQ2R"
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
              maxLength={8}
              style={{ fontSize: 20, letterSpacing: '0.12em', textAlign: 'center' }}
              required />
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button type="button" className="btn btn-outline" style={{ flex: 1, justifyContent: 'center' }} onClick={onClose}>Cancel</button>
            <button type="submit"  className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} disabled={loading}>
              {loading ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Joining…</> : 'Join trip'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TripCard({ trip, currentUserId }) {
  const isAdmin = trip.created_by === currentUserId;
  return (
    <Link to={`/trips/${trip.id}`} style={{ textDecoration: 'none' }}>
      <div className="card card-hover" style={{ height: '100%', cursor: 'pointer' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
          <div style={{
            width: 42, height: 42, borderRadius: 10,
            background: 'var(--amber-dim)', border: '1px solid var(--amber-ring)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
          }}>
            ✈
          </div>
          {isAdmin && <span className="badge badge-amber">Admin</span>}
        </div>

        <h3 style={{ fontFamily: 'var(--font-h)', fontSize: 17, fontWeight: 700, marginBottom: 6, letterSpacing: '-0.01em' }}>
          {trip.trip_name}
        </h3>
        {trip.description && (
          <p style={{ fontSize: 13, color: 'var(--text-sub)', marginBottom: 16, lineHeight: 1.5,
            overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
            {trip.description}
          </p>
        )}

        <div className="divider" style={{ margin: '14px 0' }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
          <div>
            <div style={{ color: 'var(--text-dim)', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>Members</div>
            <div style={{ fontWeight: 700, color: 'var(--text)' }}>{trip.member_count}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: 'var(--text-dim)', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>Total expenses</div>
            <div style={{ fontWeight: 700, color: 'var(--amber)' }}>₹{trip.total_expenses.toLocaleString()}</div>
          </div>
        </div>

        {isAdmin && (
          <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>Code:</span>
            <span className="mono badge badge-gray" style={{ fontSize: 12 }}>{trip.trip_code}</span>
          </div>
        )}
      </div>
    </Link>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [trips, setTrips]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin]   = useState(false);

  const load = async () => {
    try {
      const data = await api.getTrips();
      setTrips(data);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="page">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-h)', fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>
            Your trips
          </h1>
          <p style={{ color: 'var(--text-sub)', marginTop: 5, fontSize: 14 }}>
            {trips.length > 0 ? `${trips.length} trip${trips.length !== 1 ? 's' : ''}` : 'No trips yet — create or join one'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-outline" onClick={() => setShowJoin(true)}>
            + Join trip
          </button>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            + Create trip
          </button>
        </div>
      </div>

      {/* Trip grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 64 }}>
          <span className="spinner" style={{ width: 28, height: 28 }} />
        </div>
      ) : trips.length === 0 ? (
        <div className="empty-state card fade-up">
          <div className="icon">✈</div>
          <h3>No trips yet</h3>
          <p style={{ fontSize: 14, marginBottom: 24 }}>Create a new trip or join an existing one with a trip code.</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button className="btn btn-outline" onClick={() => setShowJoin(true)}>Join with code</button>
            <button className="btn btn-primary" onClick={() => setShowCreate(true)}>Create a trip</button>
          </div>
        </div>
      ) : (
        <div className="grid-2">
          {trips.map((t, i) => (
            <div key={t.id} className="fade-up" style={{ animationDelay: `${i * 0.05}s`, opacity: 0 }}>
              <TripCard trip={t} currentUserId={user.id} />
            </div>
          ))}
        </div>
      )}

      {showCreate && <CreateTripModal onClose={() => setShowCreate(false)} onCreated={load} />}
      {showJoin   && <JoinTripModal   onClose={() => setShowJoin(false)}   onJoined={load} />}
    </div>
  );
}
