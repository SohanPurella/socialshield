import React, { useState }          from 'react';
import { motion, AnimatePresence }   from 'framer-motion';
import { Search, AlertCircle, AtSign } from 'lucide-react';
import axios                         from 'axios';
import ScannerAnimation              from '../components/ScannerAnimation';
import ResultCard                    from '../components/ResultCard';
import { generateMockResult }        from '../utils/mockData';

const API_URL  = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const EXAMPLES = ['cristiano', 'bot_follow_99', 'spam_crypto_2024', 'natgeo', 'fake_acc123'];

export default function Checker() {
  const [username, setUsername] = useState('');
  const [phase,    setPhase]    = useState('input');   // input | scanning | result
  const [result,   setResult]   = useState(null);
  const [error,    setError]    = useState('');

  const handleScan = async () => {
    const clean = username.trim().replace(/^@/, '');
    if (!clean) { setError('Please enter an Instagram username.'); return; }
    setError('');
    setPhase('scanning');
    try {
      const { data } = await axios.post(`${API_URL}/analyze-account`, { username: clean }, { timeout: 30000 });
      setResult(data);
    } catch {
      setResult(generateMockResult(clean));
    }
  };

  const handleReset = () => { setPhase('input'); setResult(null); setUsername(''); };

  return (
    <div className="grid-bg" style={{ minHeight: '100vh', paddingTop: 80, paddingBottom: 80 }}>
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 1.25rem' }}>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center', marginBottom: '3rem' }}
        >
          <p className="section-label" style={{ display: 'inline-block', marginBottom: 12 }}>// Account Analyzer</p>
          <h1 style={{
            fontFamily: 'Syne', fontWeight: 800, letterSpacing: '-0.03em',
            fontSize: 'clamp(2rem,5vw,3rem)', color: '#fff', marginBottom: 10,
          }}>
            AI Account<span style={{ color: 'var(--red)' }}> Scanner</span>
          </h1>
          <p style={{ fontFamily: 'DM Sans', color: 'var(--soft)', fontSize: 16, maxWidth: 460, margin: '0 auto' }}>
            Enter any Instagram username for a comprehensive AI risk analysis.
          </p>
        </motion.div>

        <AnimatePresence mode="wait">

          {/* ── Input phase ──────────────────────────────── */}
          {phase === 'input' && (
            <motion.div key="input"
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
              style={{ maxWidth: 520, margin: '0 auto' }}
            >
              <div className="card" style={{ padding: '2rem' }}>

                <label style={{ fontFamily: 'DM Sans', fontSize: 13, color: 'var(--soft)', display: 'block', marginBottom: 8 }}>
                  Instagram Username
                </label>

                <div style={{ position: 'relative', marginBottom: 12 }}>
                  <AtSign size={15} style={{
                    position: 'absolute', left: 14, top: '50%',
                    transform: 'translateY(-50%)', color: 'var(--soft)',
                  }} />
                  <input
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value.replace(/[@\s]/g, ''))}
                    onKeyDown={e => e.key === 'Enter' && handleScan()}
                    placeholder="username"
                    className="input-field"
                    style={{ paddingLeft: 38 }}
                  />
                </div>

                {error && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '9px 12px', borderRadius: 8, marginBottom: 12,
                      background: 'rgba(229,57,53,0.08)', border: '1px solid rgba(229,57,53,0.2)',
                    }}
                  >
                    <AlertCircle size={13} style={{ color: 'var(--red)', flexShrink: 0 }} />
                    <span style={{ fontFamily: 'DM Sans', fontSize: 13, color: 'var(--red)' }}>{error}</span>
                  </motion.div>
                )}

                <button
                  onClick={handleScan}
                  disabled={!username.trim()}
                  className="btn-primary"
                  style={{
                    width: '100%', justifyContent: 'center',
                    opacity: username.trim() ? 1 : 0.4,
                    cursor:  username.trim() ? 'pointer' : 'not-allowed',
                  }}
                >
                  <Search size={15} /> Scan Account
                </button>

                {/* Examples */}
                <div style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)' }}>
                  <p style={{ fontFamily: 'DM Sans', fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>
                    Try an example:
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {EXAMPLES.map(ex => (
                      <button key={ex} onClick={() => setUsername(ex)}
                        style={{
                          padding: '4px 10px', borderRadius: 6, fontSize: 12,
                          fontFamily: 'JetBrains Mono',
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid rgba(255,255,255,0.08)',
                          color: 'var(--soft)', cursor: 'pointer',
                          transition: 'border-color 0.2s, color 0.2s',
                        }}
                        onMouseEnter={e => { e.target.style.color = '#fff'; e.target.style.borderColor = 'rgba(255,255,255,0.2)'; }}
                        onMouseLeave={e => { e.target.style.color = 'var(--soft)'; e.target.style.borderColor = 'rgba(255,255,255,0.08)'; }}
                      >
                        @{ex}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Info row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginTop: 12 }}>
                {[
                  { v: '25+',    l: 'Features analysed' },
                  { v: '3',      l: 'AI models used'    },
                  { v: '< 2s',   l: 'Scan time'         },
                ].map((c, i) => (
                  <div key={i} className="card" style={{ padding: '12px 8px', textAlign: 'center' }}>
                    <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18, color: 'var(--red)' }}>{c.v}</div>
                    <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--muted)', marginTop: 3 }}>{c.l}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ── Scanning ─────────────────────────────────── */}
          {phase === 'scanning' && (
            <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ScannerAnimation username={username.replace(/^@/, '')} onComplete={() => setPhase('result')} />
            </motion.div>
          )}

          {/* ── Result ───────────────────────────────────── */}
          {phase === 'result' && result && (
            <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <ResultCard result={result} />
              <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                <button onClick={handleReset} className="btn-outline">
                  ← Scan another account
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
