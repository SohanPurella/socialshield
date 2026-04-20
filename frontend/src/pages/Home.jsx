import React, { useEffect, useState } from 'react';
import { Link }                         from 'react-router-dom';
import { motion }                       from 'framer-motion';
import { Shield, Brain, Eye, Activity, Lock, AlertTriangle, ArrowRight, Zap } from 'lucide-react';

/* ── helpers ───────────────────────────────────────────── */
const fadeUp = (delay = 0) => ({
  initial:    { opacity: 0, y: 24 },
  animate:    { opacity: 1, y: 0  },
  transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
});

const inView = (delay = 0) => ({
  initial:    { opacity: 0, y: 20 },
  whileInView:{ opacity: 1, y: 0  },
  viewport:   { once: true },
  transition: { duration: 0.5, delay },
});

/* ── stat card ─────────────────────────────────────────── */
function StatCard({ value, label, color = '#E53935' }) {
  return (
    <div style={{ textAlign: 'left' }}>
      <div style={{ fontFamily: 'Syne', fontSize: 38, fontWeight: 800, color, letterSpacing: '-0.03em', lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontFamily: 'DM Sans', fontSize: 13, color: 'var(--soft)', marginTop: 6, fontWeight: 400 }}>
        {label}
      </div>
    </div>
  );
}

/* ── feature card ──────────────────────────────────────── */
function FeatureCard({ Icon, title, desc, delay }) {
  return (
    <motion.div {...inView(delay)} className="card card-hover" style={{ padding: '1.5rem' }}>
      <div style={{
        width: 40, height: 40, borderRadius: 10,
        background: 'rgba(229,57,53,0.1)', border: '1px solid rgba(229,57,53,0.2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14,
      }}>
        <Icon size={18} style={{ color: 'var(--red)' }} />
      </div>
      <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, color: '#fff', marginBottom: 8 }}>
        {title}
      </h3>
      <p style={{ fontFamily: 'DM Sans', fontSize: 14, color: 'var(--soft)', lineHeight: 1.65, margin: 0 }}>
        {desc}
      </p>
    </motion.div>
  );
}

const FEATURES = [
  { Icon: Brain,         title: 'Ensemble AI',           delay: 0,
    desc: 'Three AI models in parallel — XGBoost, Activity MLP, and DistilBERT — fused into one weighted score.' },
  { Icon: Eye,           title: '25+ Signal Analysis',   delay: .06,
    desc: 'Follower ratios, engagement rates, posting patterns, bio text, and username characteristics.' },
  { Icon: Activity,      title: 'Real-Time Detection',   delay: .12,
    desc: 'Sub-second risk scoring with explainable outputs and full model breakdown.' },
  { Icon: Lock,          title: 'Privacy-First',          delay: .18,
    desc: 'Rate limiting, IP hashing, and GDPR-compliant caching. No personal data stored.' },
  { Icon: AlertTriangle, title: 'Bot Network Detection', delay: .24,
    desc: 'Graph-based analysis to detect coordinated bot clusters and mass-follow rings.' },
  { Icon: Zap,           title: 'Instant Reports',        delay: .30,
    desc: 'Visual radar chart, model scores, signal list, and a plain-language AI explanation.' },
];

export default function Home() {
  const [tIdx,  setTIdx]  = useState(0);
  const [typed, setTyped] = useState('');
  const PHRASES = ['instagram account', 'bot network', 'spam profile', 'fake follower'];

  useEffect(() => {
    const full = PHRASES[tIdx];
    let i = 0, deleting = false, paused = false;
    const id = setInterval(() => {
      if (paused) return;
      if (!deleting) {
        setTyped(full.slice(0, i + 1));
        i++;
        if (i === full.length) { deleting = true; paused = true; setTimeout(() => { paused = false; }, 1400); }
      } else {
        setTyped(full.slice(0, i - 1));
        i--;
        if (i === 0) { deleting = false; setTIdx(p => (p + 1) % PHRASES.length); clearInterval(id); }
      }
    }, deleting ? 32 : 60);
    return () => clearInterval(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tIdx]);

  return (
    <div style={{ minHeight: '100vh' }}>

      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="grid-bg" style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '120px 1.5rem 80px', textAlign: 'center', position: 'relative',
      }}>
        {/* Ambient glow */}
        <div style={{
          position: 'absolute', top: '30%', left: '50%', transform: 'translate(-50%,-50%)',
          width: 500, height: 500, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(229,57,53,0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <motion.div {...fadeUp(0)}>
          <div className="tag" style={{ marginBottom: 28 }}>
            <span className="dot-live" />
            AI-Powered Threat Intelligence
          </div>
        </motion.div>

        <motion.h1 {...fadeUp(0.1)} style={{
          fontFamily: 'Syne', fontWeight: 800, lineHeight: 1.02,
          fontSize: 'clamp(2.8rem, 7vw, 5.5rem)',
          letterSpacing: '-0.04em', color: '#fff',
          maxWidth: 820, margin: '0 auto 1rem',
        }}>
          Detect Fake Instagram{' '}
          <span style={{ color: 'var(--red)' }}>Accounts</span>{' '}
          with AI
        </motion.h1>

        <motion.div {...fadeUp(0.2)} style={{
          fontFamily: 'JetBrains Mono', fontSize: 15, height: 30, marginBottom: 12,
          color: 'rgba(229,57,53,0.7)',
        }}>
          Scanning{' '}
          <span style={{ color: 'var(--red)' }}>{typed}</span>
          <span style={{ color: 'var(--red)', animation: 'livePulse 1s step-end infinite' }}>|</span>
        </motion.div>

        <motion.p {...fadeUp(0.25)} style={{
          fontFamily: 'DM Sans', fontSize: 17, color: 'var(--soft)',
          maxWidth: 500, margin: '0 auto 2.5rem', lineHeight: 1.7,
        }}>
          Military-grade ensemble AI — three models fused into one risk score with full explainability.
        </motion.p>

        <motion.div {...fadeUp(0.35)} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link to="/checker" style={{ textDecoration: 'none' }}>
            <button className="btn-primary">
              Scan an Account <ArrowRight size={15} />
            </button>
          </Link>
          <Link to="/about" style={{ textDecoration: 'none' }}>
            <button className="btn-outline">
              How It Works
            </button>
          </Link>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div {...fadeUp(0.6)} style={{ position: 'absolute', bottom: 32, left: '50%', transform: 'translateX(-50%)' }}>
          <div style={{ width: 1, height: 40, background: 'linear-gradient(to bottom, rgba(229,57,53,0.6), transparent)', margin: '0 auto' }} />
        </motion.div>
      </section>

      {/* ── Stats bar ────────────────────────────────────── */}
      <section style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '3rem 1.5rem' }}>
        <div style={{ maxWidth: 900, margin: '0 auto',
          display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '2rem' }}
          className="md:grid-cols-4">
          <StatCard value="98.2%"   label="Detection accuracy"       />
          <StatCard value="25+"     label="AI signal detectors"      color="#F59E0B" />
          <StatCard value="3"       label="Ensemble models"          color="#3B82F6" />
          <StatCard value="< 2s"    label="Average scan time"        color="#22C55E" />
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────── */}
      <section style={{ padding: '6rem 1.5rem', maxWidth: 1100, margin: '0 auto' }}>
        <motion.div {...inView(0)} style={{ marginBottom: '3rem' }}>
          <p className="section-label">// Capabilities</p>
          <h2 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 'clamp(1.8rem,4vw,2.8rem)',
            letterSpacing: '-0.03em', color: '#fff', maxWidth: 460 }}>
            Everything you need to spot a fake.
          </h2>
        </motion.div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 14 }}>
          {FEATURES.map((f, i) => <FeatureCard key={i} {...f} />)}
        </div>
      </section>

      {/* ── Pipeline ─────────────────────────────────────── */}
      <section style={{ padding: '5rem 1.5rem', background: 'var(--dark)' }}>
        <div style={{ maxWidth: 860, margin: '0 auto', textAlign: 'center' }}>
          <motion.div {...inView(0)} style={{ marginBottom: '3rem' }}>
            <p className="section-label">// How it works</p>
            <h2 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 'clamp(1.8rem,4vw,2.6rem)',
              letterSpacing: '-0.03em', color: '#fff' }}>
              5 steps to a risk report.
            </h2>
          </motion.div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
            {[
              { n: '01', label: 'Input',    sub: 'Enter username' },
              { n: '02', label: 'Extract',  sub: 'Feature engineering' },
              { n: '03', label: 'Analyse',  sub: 'ML + LLM models' },
              { n: '04', label: 'Score',    sub: 'Ensemble fusion' },
              { n: '05', label: 'Report',   sub: 'Full AI report' },
            ].map((s, i, arr) => (
              <React.Fragment key={s.n}>
                <motion.div {...inView(i * 0.08)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{
                    width: 52, height: 52, borderRadius: '50%',
                    border: '1px solid rgba(229,57,53,0.35)',
                    background: 'rgba(229,57,53,0.06)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8,
                  }}>
                    <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 13, color: 'var(--red)' }}>{s.n}</span>
                  </div>
                  <span style={{ fontFamily: 'Syne', fontWeight: 600, fontSize: 12, color: '#fff' }}>{s.label}</span>
                  <span style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--muted)' }}>{s.sub}</span>
                </motion.div>
                {i < arr.length - 1 && (
                  <div style={{ width: 28, height: 1, background: 'rgba(229,57,53,0.2)', flexShrink: 0 }} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────── */}
      <section style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
        <motion.div {...inView(0)}>
          <p className="section-label" style={{ display: 'inline-block', marginBottom: 16 }}>// Ready</p>
          <h2 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 'clamp(2rem,5vw,3.4rem)',
            letterSpacing: '-0.03em', color: '#fff', marginBottom: 12 }}>
            Start your first scan.
          </h2>
          <p style={{ fontFamily: 'DM Sans', color: 'var(--soft)', marginBottom: '2rem', fontSize: 16 }}>
            Enter any Instagram username. Results in under 2 seconds.
          </p>
          <Link to="/checker" style={{ textDecoration: 'none' }}>
            <button className="btn-primary" style={{ padding: '15px 36px', fontSize: 14 }}>
              Launch Analyzer <ArrowRight size={16} />
            </button>
          </Link>
        </motion.div>
      </section>

    </div>
  );
}
