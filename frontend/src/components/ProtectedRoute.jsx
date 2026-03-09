import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100vh', gap: 14,
      }}>
        <div className="spinner" />
        <span style={{ color: 'var(--text-sub)', fontFamily: 'var(--font-h)' }}>Loading…</span>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" replace />;
}
