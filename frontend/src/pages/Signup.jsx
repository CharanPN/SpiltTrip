import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const { register } = useAuth();
  const navigate     = useNavigate();
  const [form, setForm]   = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError('Passwords do not match'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await register(form.name.trim(), form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-sm fade-up">
      <div style={{ textAlign: 'center', marginBottom: 36 }}>
        <div style={{
          width: 52, height: 52, borderRadius: 14,
          background: 'var(--amber)', fontSize: 24,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 18px',
        }}>✈</div>
        <h1 style={{ fontFamily: 'var(--font-h)', fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>
          Create your account
        </h1>
        <p style={{ color: 'var(--text-sub)', marginTop: 8, fontSize: 15 }}>
          Free forever. No credit card required.
        </p>
      </div>

      <div className="card" style={{ padding: 32 }}>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {error && <div className="alert alert-error">{error}</div>}

          <div className="field">
            <label className="label">Full Name</label>
            <input className="input" name="name" placeholder="Arjun Sharma"
              value={form.name} onChange={handle} required />
          </div>

          <div className="field">
            <label className="label">Email</label>
            <input className="input" name="email" type="email" placeholder="you@example.com"
              value={form.email} onChange={handle} required />
          </div>

          <div className="field">
            <label className="label">Password</label>
            <input className="input" name="password" type="password" placeholder="Min. 6 characters"
              value={form.password} onChange={handle} required />
          </div>

          <div className="field">
            <label className="label">Confirm Password</label>
            <input className="input" name="confirm" type="password" placeholder="Repeat password"
              value={form.confirm} onChange={handle} required />
          </div>

          <button className="btn btn-primary btn-lg" type="submit" disabled={loading}
            style={{ width: '100%', justifyContent: 'center' }}>
            {loading
              ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Creating account…</>
              : 'Create account'}
          </button>
        </form>
      </div>

      <p style={{ textAlign: 'center', marginTop: 20, color: 'var(--text-sub)', fontSize: 14 }}>
        Already have an account?{' '}
        <Link to="/login" style={{ color: 'var(--amber)', fontWeight: 600 }}>Sign in</Link>
      </p>
    </div>
  );
}
