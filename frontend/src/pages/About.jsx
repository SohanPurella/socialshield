import React from 'react';
import { motion } from 'framer-motion';
import { Globe, Code, Brain, Database, Cpu, Shield, Layers, GitBranch } from 'lucide-react';

const inView = (delay = 0) => ({
  initial:    { opacity: 0, y: 18 },
  whileInView:{ opacity: 1, y: 0  },
  viewport:   { once: true },
  transition: { duration: 0.45, delay },
});

const TECH = [
  { Icon: Globe,     title: 'Frontend',     delay: 0,
    items: ['React 18 + React Router v6', 'Tailwind CSS', 'Framer Motion', 'Recharts data viz', 'Axios HTTP client'] },
  { Icon: Code,      title: 'Backend API',  delay: .06,
    items: ['Node.js + Express', 'REST architecture', 'Rate limiting', 'CORS + Helmet security', 'Mongoose + MongoDB'] },
  { Icon: Brain,     title: 'ML Service',   delay: .12,
    items: ['Python 3.11 + FastAPI', 'scikit-learn pipeline', 'XGBoost boosting', 'PyTorch + Transformers', 'DistilBERT LLM'] },
  { Icon: Database,  title: 'Database',     delay: .18,
    items: ['MongoDB Atlas', 'Mongoose validation', 'TTL indexes (24h)', 'Aggregation pipelines', 'Indexed queries'] },
  { Icon: Cpu,       title: 'AI Models',    delay: .24,
    items: ['Random Forest', 'XGBoost classifier', 'MLP Neural Network', 'DistilBERT fine-tuned', 'SHAP explainability'] },
  { Icon: Shield,    title: 'Security',     delay: .30,
    items: ['Rate limiting per IP', 'Input sanitisation', 'Helmet HTTP headers', 'IP hashing (privacy)', 'GDPR-compliant design'] },
  { Icon: Layers,    title: 'Deployment',   delay: .36,
    items: ['Frontend → Vercel', 'Backend → Render', 'ML → Docker', 'DB → MongoDB Atlas', 'CI/CD → GitHub Actions'] },
  { Icon: GitBranch, title: 'Graph AI',     delay: .42,
    items: ['NetworkX analysis', 'Bot cluster detection', 'Community detection', 'Node embeddings', 'Interaction graphs'] },
];

const PIPELINE = [
  { n: '01', label: 'Input',        desc: 'User submits an Instagram username via the React frontend.',             color: '#E53935' },
  { n: '02', label: 'Gateway',      desc: 'Express validates, rate-limits, and proxies the request.',              color: '#F97316' },
  { n: '03', label: 'Features',     desc: 'FeatureExtractor derives 25 numerical signals from profile metadata.',  color: '#F59E0B' },
  { n: '04', label: 'Feat Model',   desc: 'XGBoost + Random Forest scores profile & behaviour features. (40%)',    color: '#22C55E' },
  { n: '05', label: 'Act Model',    desc: 'MLP Neural Network scores engagement & posting patterns. (30%)',        color: '#3B82F6' },
  { n: '06', label: 'LLM Model',    desc: 'DistilBERT classifies bio/captions as normal/spam/scam. (30%)',         color: '#8B5CF6' },
  { n: '07', label: 'Ensemble',     desc: 'Weighted fusion: Final = 0.40×Feat + 0.30×Activity + 0.30×Text.',      color: '#E53935' },
  { n: '08', label: 'Report',       desc: 'Full visual risk report returned — charts, signals, AI explanation.',   color: '#F97316' },
];

function TechCard({ Icon, title, delay, items }) {
  return (
    <motion.div {...inView(delay)} className="card card-hover" style={{ padding: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <div style={{
          width: 34, height: 34, borderRadius: 9,
          background: 'rgba(229,57,53,0.09)', border: '1px solid rgba(229,57,53,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={15} style={{ color: 'var(--red)' }} />
        </div>
        <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 14, color: '#fff', margin: 0 }}>{title}</h3>
      </div>
      {items.map((item, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
          <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--red)', flexShrink: 0 }} />
          <span style={{ fontFamily: 'DM Sans', fontSize: 12, color: 'var(--soft)' }}>{item}</span>
        </div>
      ))}
    </motion.div>
  );
}

export default function About() {
  return (
    <div className="grid-bg" style={{ minHeight: '100vh', paddingTop: 80, paddingBottom: 80 }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 1.25rem' }}>

        {/* Header */}
        <motion.div {...inView(0)} style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <p className="section-label" style={{ display: 'inline-block', marginBottom: 12 }}>// Technology</p>
          <h1 style={{
            fontFamily: 'Syne', fontWeight: 800, letterSpacing: '-0.03em',
            fontSize: 'clamp(2rem,5vw,3rem)', color: '#fff', marginBottom: 10,
          }}>
            Tech <span style={{ color: 'var(--red)' }}>Architecture</span>
          </h1>
          <p style={{ fontFamily: 'DM Sans', color: 'var(--soft)', fontSize: 16, maxWidth: 500, margin: '0 auto' }}>
            A full-stack AI system for real-time fake account detection.
          </p>
        </motion.div>

        {/* Tech grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 12, marginBottom: '3rem' }}>
          {TECH.map((t, i) => <TechCard key={i} {...t} />)}
        </div>

        {/* Pipeline */}
        <div className="card" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
          <p className="section-label">Detection Pipeline</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {PIPELINE.map((p, i) => (
              <motion.div key={i} {...inView(i * 0.05)}
                style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                  background: `${p.color}12`, border: `1px solid ${p.color}28`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 10, color: p.color }}>{p.n}</span>
                </div>
                <div style={{ paddingTop: 5 }}>
                  <span style={{ fontFamily: 'Syne', fontWeight: 600, fontSize: 12, color: p.color, marginRight: 10 }}>
                    {p.label}
                  </span>
                  <span style={{ fontFamily: 'DM Sans', fontSize: 13, color: 'var(--soft)' }}>{p.desc}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Ensemble formula */}
        <motion.div {...inView(0)} className="card" style={{ padding: '2rem', textAlign: 'center', marginBottom: '1.5rem' }}>
          <p className="section-label" style={{ display: 'inline-block', marginBottom: 14 }}>Ensemble Formula</p>
          <p style={{ fontFamily: 'JetBrains Mono', fontSize: 'clamp(13px,2.2vw,18px)', color: 'var(--text)', marginBottom: 8 }}>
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
          <p style={{ fontFamily: 'DM Sans', fontSize: 12, color: 'var(--muted)' }}>
            Score ∈ [0, 1] — 0 = Real · 1 = Fake
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginTop: '1.25rem' }}>
            {[
              { label: 'Feature Model',  weight: '40%', sub: 'XGBoost + RF',       color: '#E53935' },
              { label: 'Activity Model', weight: '30%', sub: 'MLP Neural Network', color: '#F97316' },
              { label: 'LLM Text',       weight: '30%', sub: 'DistilBERT',         color: '#F59E0B' },
            ].map((m, i) => (
              <div key={i} style={{
                padding: '14px 8px', borderRadius: 10,
                background: `${m.color}08`, border: `1px solid ${m.color}18`,
              }}>
                <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 26, color: m.color, marginBottom: 4 }}>{m.weight}</div>
                <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--soft)', marginBottom: 2 }}>{m.label}</div>
                <div style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: 'var(--muted)' }}>{m.sub}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Deploy guide */}
        <div className="card" style={{ padding: '2rem' }}>
          <p className="section-label">Deployment Guide</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 14 }}>
            {[
              { title: 'Frontend → Vercel',       color: '#3B82F6',
                steps: ['cd frontend', 'npm install && npm run build', 'vercel deploy', 'Set REACT_APP_API_URL env'] },
              { title: 'Backend → Render',         color: '#22C55E',
                steps: ['cd backend', 'npm install', 'Set MONGO_URI + ML_SERVICE_URL env', 'Deploy as Web Service'] },
              { title: 'ML Service → Docker',      color: '#F59E0B',
                steps: ['cd ml-service', 'docker build -t socialshield-ml .', 'docker run -p 8000:8000 socialshield-ml', 'Docs at :8000/docs'] },
              { title: 'Database → Atlas',         color: '#E53935',
                steps: ['Create free cluster at mongodb.com/atlas', 'Add database user + password', 'Allow 0.0.0.0/0 access', 'Paste URI into backend .env'] },
            ].map((d, i) => (
              <div key={i} style={{ borderRadius: 10, padding: '1rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: d.color, display: 'inline-block' }} />
                  <h4 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 13, color: '#fff', margin: 0 }}>{d.title}</h4>
                </div>
                <div style={{ background: '#080808', borderRadius: 6, padding: '10px 12px' }}>
                  {d.steps.map((s, j) => (
                    <div key={j} style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: 'var(--soft)', lineHeight: 1.9 }}>
                      <span style={{ color: '#22C55E', marginRight: 6 }}>$</span>{s}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
