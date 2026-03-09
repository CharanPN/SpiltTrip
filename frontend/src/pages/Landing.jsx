import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const features = [
  { icon: '✈', title: 'Trip-centric',     desc: 'Create a trip, share the join code, done. Everyone\'s on the same page instantly.' },
  { icon: '🔢', title: 'Smart splits',     desc: 'Select exactly who\'s included in each expense — no forced equal splits.' },
  { icon: '⚡', title: 'Auto settlement',  desc: 'Optimal settlement plan generated automatically, minimising transactions.' },
  { icon: '🔒', title: 'Secure by design', desc: 'Trip data is private — only members can see expenses and balances.' },
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div>
      {/* Hero */}
      <section style={{
        maxWidth: 1080, margin: '0 auto',
        padding: '80px 24px 64px',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        textAlign: 'center',
      }}>
        <div className="fade-up" style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'var(--amber-dim)',
          border: '1px solid var(--amber-ring)',
          borderRadius: 20, padding: '5px 14px',
          fontSize: 13, fontWeight: 600, color: 'var(--amber)',
          marginBottom: 28,
        }}>
          ✈ No more arguing about who owes what
        </div>

        <h1 className="fade-up" style={{
          fontFamily: 'var(--font-h)', fontSize: 'clamp(36px, 7vw, 68px)',
          fontWeight: 800, letterSpacing: '-0.03em',
          lineHeight: 1.1, marginBottom: 22,
          animationDelay: '0.05s', opacity: 0,
        }}>
          Split trip expenses<br />
          <span style={{ color: 'var(--amber)' }}>without the drama</span>
        </h1>

        <p className="fade-up" style={{
          fontSize: 18, color: 'var(--text-sub)', maxWidth: 520,
          marginBottom: 40, fontWeight: 400, lineHeight: 1.7,
          animationDelay: '0.1s', opacity: 0,
        }}>
          One app for all your group travel expenses. Add costs on the go, see live
          balances, and settle up with a single smart payment plan.
        </p>

        <div className="fade-up" style={{
          display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center',
          animationDelay: '0.15s', opacity: 0,
        }}>
          {user ? (
            <Link to="/dashboard" className="btn btn-primary btn-lg">
              Go to Dashboard →
            </Link>
          ) : (
            <>
              <Link to="/signup" className="btn btn-primary btn-lg">
                Start for free
              </Link>
              <Link to="/login" className="btn btn-outline btn-lg">
                Sign in
              </Link>
            </>
          )}
        </div>

        {/* Mock code badge */}
        <div className="fade-up" style={{
          marginTop: 52, animationDelay: '0.2s', opacity: 0,
          display: 'inline-flex', alignItems: 'center', gap: 12,
          background: 'var(--navy-3)', border: '1px solid var(--border-md)',
          borderRadius: 12, padding: '10px 18px',
          fontSize: 14, color: 'var(--text-sub)',
        }}>
          Share a trip code like&nbsp;
          <span className="mono" style={{
            background: 'var(--amber-dim)', color: 'var(--amber)',
            padding: '3px 10px', borderRadius: 6, fontSize: 15, fontWeight: 700,
          }}>
            GX4MQ2R
          </span>
          &nbsp;and everyone's in
        </div>
      </section>

      {/* Divider line */}
      <div style={{ maxWidth: 1080, margin: '0 auto 64px', padding: '0 24px' }}>
        <div className="divider" />
      </div>

      {/* Features */}
      <section style={{ maxWidth: 1080, margin: '0 auto', padding: '0 24px 96px' }}>
        <h2 style={{
          fontFamily: 'var(--font-h)', fontSize: 26, fontWeight: 700,
          textAlign: 'center', marginBottom: 40, letterSpacing: '-0.02em',
        }}>
          Everything your group needs
        </h2>

        <div className="grid-2">
          {features.map((f, i) => (
            <div key={i} className="card card-hover fade-up" style={{
              animationDelay: `${0.05 * i}s`, opacity: 0,
              display: 'flex', gap: 16, alignItems: 'flex-start',
            }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                background: 'var(--amber-dim)', border: '1px solid var(--amber-ring)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 20,
              }}>
                {f.icon}
              </div>
              <div>
                <h3 style={{ fontFamily: 'var(--font-h)', fontSize: 16, fontWeight: 700, marginBottom: 6 }}>
                  {f.title}
                </h3>
                <p style={{ fontSize: 14, color: 'var(--text-sub)', lineHeight: 1.6 }}>
                  {f.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA footer */}
      {!user && (
        <section style={{
          background: 'var(--navy-2)', borderTop: '1px solid var(--border)',
          padding: '64px 24px', textAlign: 'center',
        }}>
          <h2 style={{
            fontFamily: 'var(--font-h)', fontSize: 28, fontWeight: 700,
            marginBottom: 16, letterSpacing: '-0.02em',
          }}>
            Ready for your next trip?
          </h2>
          <p style={{ color: 'var(--text-sub)', marginBottom: 28, fontSize: 16 }}>
            Create a free account and share the code with your group.
          </p>
          <Link to="/signup" className="btn btn-primary btn-lg">
            Create free account
          </Link>
        </section>
      )}
    </div>
  );
}
