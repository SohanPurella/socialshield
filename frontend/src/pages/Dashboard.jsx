import React, { useState, useEffect } from 'react';
import { motion }                       from 'framer-motion';
import { Link }                         from 'react-router-dom';
import { BarChart2, Shield, Search, AlertTriangle, RefreshCw, ArrowRight } from 'lucide-react';
import axios                            from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

/* ── empty state ───────────────────────────────────────── */
function EmptyState() {
  return (
    <div style={{ textAlign: 'center', padding: '4rem 1.5rem' }}>
      <div style={{
        width: 64, height: 64, borderRadius: 16, margin: '0 auto 20px',
        background: 'rgba(229,57,53,0.08)', border: '1px solid rgba(229,57,53,0.18)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <BarChart2 size={26} style={{ color: 'var(--red)' }} />
      </div>
      <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18, color: '#fff', marginBottom: 8 }}>
        No data yet
      </h3>
      <p style={{ fontFamily: 'DM Sans', fontSize: 14, color: 'var(--soft)', maxWidth: 360, margin: '0 auto 20px', lineHeight: 1.65 }}>
        Dashboard stats are populated from real scans. Run your first scan to see live data here.
      </p>
      <Link to="/checker" style={{ textDecoration: 'none' }}>
        <button className="btn-primary" style={{ fontSize: 13, padding: '10px 22px' }}>
          Run First Scan <ArrowRight size={14} />
        </button>
      </Link>
    </div>
  );
}

/* ── stat card ─────────────────────────────────────────── */
function StatCard({ Icon, title, value, color, delay, note }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className="card"
      style={{ padding: '1.25rem' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 9,
          background: `${color}14`, border: `1px solid ${color}22`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={16} style={{ color }} />
        </div>
      </div>
      <div style={{ fontFamily: 'Syne', fontSize: 30, fontWeight: 800, color, letterSpacing: '-0.03em' }}>{value}</div>
      <div style={{ fontFamily: 'DM Sans', fontSize: 12, color: 'var(--soft)', marginTop: 4 }}>{title}</div>
      {note && <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{note}</div>}
    </motion.div>
  );
}

export default function Dashboard() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');
  const [lastFetch, setLastFetch] = useState(null);

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await axios.get(`${API_URL}/stats`, { timeout: 8000 });
      setStats(data);
      setLastFetch(new Date());
    } catch (err) {
      setError('Could not reach backend. Make sure the server is running on port 5000.');
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStats(); }, []);

  const hasData = stats && stats.total_scans > 0;

  return (
    <div className="grid-bg" style={{ minHeight: '100vh', paddingTop: 80, paddingBottom: 80 }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 1.25rem' }}>

        {/* Header */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: '2rem' }}>
          <p className="section-label">// Intelligence Dashboard</p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <h1 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 'clamp(1.6rem,4vw,2.4rem)',
              letterSpacing: '-0.03em', color: '#fff', margin: 0 }}>
              Scan <span style={{ color: 'var(--red)' }}>Analytics</span>
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {lastFetch && (
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: 'var(--muted)' }}>
                  Updated {lastFetch.toLocaleTimeString()}
                </span>
              )}
              <button onClick={fetchStats} disabled={loading}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '7px 14px', borderRadius: 8,
                  background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)',
                  color: 'var(--soft)', cursor: 'pointer', fontSize: 12, fontFamily: 'DM Sans',
                }}
              >
                <RefreshCw size={12} style={{ animation: loading ? 'spin 0.8s linear infinite' : 'none' }} />
                Refresh
              </button>
            </div>
          </div>
        </motion.div>

        {/* Backend disconnected */}
        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            style={{
              display: 'flex', alignItems: 'flex-start', gap: 12,
              padding: '16px', borderRadius: 12, marginBottom: '1.5rem',
              background: 'rgba(229,57,53,0.06)', border: '1px solid rgba(229,57,53,0.2)',
            }}
          >
            <AlertTriangle size={16} style={{ color: 'var(--red)', flexShrink: 0, marginTop: 1 }} />
            <div>
              <p style={{ fontFamily: 'Syne', fontWeight: 600, fontSize: 14, color: '#fff', marginBottom: 4 }}>
                Backend not connected
              </p>
              <p style={{ fontFamily: 'DM Sans', fontSize: 13, color: 'var(--soft)', lineHeight: 1.6, margin: 0 }}>
                {error}
              </p>
              <p style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: 'var(--muted)', marginTop: 8 }}>
                Run: <span style={{ color: 'var(--red)' }}>cd backend && npm run dev</span>
              </p>
            </div>
          </motion.div>
        )}

        {/* Loading */}
        {loading && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
            <div className="spinner" />
          </div>
        )}

        {/* No data yet */}
        {!loading && !error && !hasData && (
          <div className="card">
            <EmptyState />
          </div>
        )}

        {/* Real stats */}
        {!loading && hasData && (
          <>
            {/* Stat cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 14, marginBottom: 20 }}>
              <StatCard Icon={Search}        title="Total Scans"        value={stats.total_scans.toLocaleString()}  color="#3B82F6" delay={0}    />
              <StatCard Icon={AlertTriangle} title="Fake Detected"      value={stats.fake_detected?.toLocaleString() ?? '—'}   color="#E53935" delay={0.06} />
              <StatCard Icon={Shield}        title="Real Verified"      value={stats.real_verified?.toLocaleString() ?? '—'}   color="#22C55E" delay={0.12} />
              <StatCard Icon={BarChart2}     title="Last 24h Scans"     value={stats.last_24h?.scans?.toLocaleString() ?? '—'} color="#F59E0B" delay={0.18} />
            </div>

            {/* Model accuracy */}
            <div className="card" style={{ padding: '1.5rem', marginBottom: 14 }}>
              <p className="section-label">Model Performance</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: '1.5rem' }}>
                {[
                  { label: 'Random Forest',  acc: 94.2, color: '#E53935' },
                  { label: 'XGBoost',        acc: 96.8, color: '#F97316' },
                  { label: 'DistilBERT LLM', acc: 91.5, color: '#F59E0B' },
                ].map((m, i) => (
                  <div key={i}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontFamily: 'DM Sans', fontSize: 13, color: 'var(--text)' }}>{m.label}</span>
                      <span style={{ fontFamily: 'JetBrains Mono', fontSize: 12, color: m.color }}>{m.acc}%</span>
                    </div>
                    <div className="progress-track">
                      <motion.div className="progress-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${m.acc}%` }}
                        transition={{ delay: 0.3 + i * 0.1, duration: 0.7 }}
                        style={{ background: m.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Ensemble formula */}
            <div className="card" style={{ padding: '1.5rem' }}>
              <p className="section-label">Ensemble Formula</p>
              <p style={{ fontFamily: 'JetBrains Mono', fontSize: 14, color: 'var(--text)', lineHeight: 1.8 }}>
                <span style={{ color: '#E53935' }}>Score</span>
                <span style={{ color: 'var(--muted)' }}> = </span>
                <span style={{ color: '#E53935' }}>0.40</span>
                <span style={{ color: 'var(--soft)' }}> × Feature </span>
                <span style={{ color: 'var(--muted)' }}>+ </span>
                <span style={{ color: '#F97316' }}>0.30</span>
                <span style={{ color: 'var(--soft)' }}> × Activity </span>
                <span style={{ color: 'var(--muted)' }}>+ </span>
                <span style={{ color: '#F59E0B' }}>0.30</span>
                <span style={{ color: 'var(--soft)' }}> × TextLLM</span>
              </p>
              <p style={{ fontFamily: 'DM Sans', fontSize: 12, color: 'var(--muted)', marginTop: 8 }}>
                Score ∈ [0, 1] — 0 = Real · 1 = Fake
              </p>
            </div>
          </>
        )}

        {/* Connect guide — always shown when backend is down */}
        {!loading && error && (
          <div className="card" style={{ padding: '1.5rem', marginTop: 14 }}>
            <p className="section-label">Setup Guide</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 14 }}>
              {[
                { step: '01', title: 'Start Backend',    cmd: 'cd backend\nnpm install\nnpm run dev' },
                { step: '02', title: 'Start ML Service', cmd: 'cd ml-service\npip install -r requirements.txt\nuvicorn main:app --port 8000' },
                { step: '03', title: 'Set .env file',    cmd: 'MONGO_URI=mongodb+srv://...\nML_SERVICE_URL=http://localhost:8000' },
              ].map((g, i) => (
                <div key={i} style={{
                  padding: '1rem', borderRadius: 10,
                  background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: 'var(--red)' }}>{g.step}</span>
                    <span style={{ fontFamily: 'Syne', fontWeight: 600, fontSize: 13, color: '#fff' }}>{g.title}</span>
                  </div>
                  <div style={{ background: '#080808', borderRadius: 6, padding: '10px 12px' }}>
                    {g.cmd.split('\n').map((line, j) => (
                      <div key={j} style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#22C55E', lineHeight: 1.8 }}>
                        <span style={{ color: 'var(--muted)', marginRight: 6 }}>$</span>{line}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
