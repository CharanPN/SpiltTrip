import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      height: 64,
      background: 'rgba(11,18,32,0.88)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center',
      padding: '0 24px',
    }}>
      <div style={{
        maxWidth: 1080, margin: '0 auto', width: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        {/* Logo */}
        <Link
          to={user ? '/dashboard' : '/'}
          style={{ display: 'flex', alignItems: 'center', gap: 10 }}
        >
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'var(--amber)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 17, fontWeight: 700,
          }}>✈</div>
          <span style={{
            fontFamily: 'var(--font-h)', fontWeight: 700, fontSize: 17,
            color: 'var(--text)', letterSpacing: '-0.02em',
          }}>
            Split<span style={{ color: 'var(--amber)' }}>Trip</span>
          </span>
        </Link>

        {/* Right side */}
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {location.pathname !== '/dashboard' && (
              <Link
                to="/dashboard"
                style={{ fontSize: 14, color: 'var(--text-sub)', fontWeight: 500 }}
              >
                ← Dashboard
              </Link>
            )}
            <div style={{
              width: 34, height: 34, borderRadius: '50%',
              background: 'var(--amber-dim)',
              border: '1px solid var(--amber-ring)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--font-h)', fontWeight: 700, fontSize: 14,
              color: 'var(--amber)',
            }}>
              {user.name[0].toUpperCase()}
            </div>
            <span style={{ fontSize: 13, color: 'var(--text-sub)' }}>
              {user.name}
            </span>
            <button onClick={handleLogout} className="btn btn-outline btn-sm">
              Logout
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/login"  className="btn btn-outline btn-sm">Sign in</Link>
            <Link to="/signup" className="btn btn-primary btn-sm">Get started</Link>
          </div>
        )}
      </div>
    </nav>
  );
}
