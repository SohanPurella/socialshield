import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Wifi, Database, Eye, Cpu, Brain, Shield, FileText } from 'lucide-react';

const STEPS = [
  { Icon: Wifi,      text: 'Connecting to data layer',       ms: 650 },
  { Icon: Database,  text: 'Extracting profile features',    ms: 800 },
  { Icon: Eye,       text: 'Analysing account signals',      ms: 700 },
  { Icon: Cpu,       text: 'Running XGBoost feature model',  ms: 900 },
  { Icon: Brain,     text: 'LLM text analysis',              ms: 850 },
  { Icon: Shield,    text: 'Ensemble fusion — scoring',      ms: 600 },
  { Icon: FileText,  text: 'Generating threat report',       ms: 500 },
];

export default function ScannerAnimation({ username, onComplete }) {
  const [current, setCurrent] = useState(0);
  const [done,    setDone]    = useState([]);
  const [pct,     setPct]     = useState(0);

  useEffect(() => {
    let idx = 0;
    const run = () => {
      if (idx >= STEPS.length) { setPct(100); setTimeout(() => onComplete && onComplete(), 350); return; }
      setCurrent(idx);
      setTimeout(() => {
        setDone(prev => [...prev, idx]);
        setPct(Math.round(((idx + 1) / STEPS.length) * 100));
        idx++;
        run();
      }, STEPS[idx].ms);
    };
    run();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0  }}
      style={{ maxWidth: 520, margin: '0 auto' }}
    >
      <div className="card" style={{ padding: '2rem' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 8 }}>
            <div className="spinner" />
          </div>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18, color: '#fff', marginBottom: 4 }}>
            Analysing Account
          </h3>
          <p style={{ fontFamily: 'JetBrains Mono', fontSize: 12, color: 'var(--red)' }}>
            @{username}
          </p>
        </div>

        {/* Steps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: '1.5rem' }}>
          {STEPS.map((step, i) => {
            const isDone   = done.includes(i);
            const isActive = i === current && !isDone;
            const opacity  = i > current ? 0.3 : 1;
            return (
              <motion.div key={i}
                animate={{ opacity }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '9px 12px', borderRadius: 8,
                  background: isActive ? 'rgba(229,57,53,0.07)' : 'transparent',
                  border: isActive ? '1px solid rgba(229,57,53,0.2)' : '1px solid transparent',
                  transition: 'all 0.25s',
                }}
              >
                <step.Icon size={14} style={{
                  color:    isDone ? '#22C55E' : isActive ? 'var(--red)' : 'var(--muted)',
                  flexShrink: 0,
                }} />
                <span style={{
                  fontFamily: 'DM Sans', fontSize: 13,
                  color: isDone ? 'var(--text)' : isActive ? '#fff' : 'var(--muted)',
                  flex: 1,
                }}>
                  {step.text}
                </span>
                {isDone   && <span style={{ fontSize: 11, color: '#22C55E', fontFamily: 'JetBrains Mono' }}>done</span>}
                {isActive && <span style={{ fontSize: 11, color: 'var(--red)', fontFamily: 'JetBrains Mono' }}>running</span>}
              </motion.div>
            );
          })}
        </div>

        {/* Progress */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ fontFamily: 'DM Sans', fontSize: 12, color: 'var(--soft)' }}>Progress</span>
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 12, color: 'var(--red)' }}>{pct}%</span>
        </div>
        <div className="progress-track">
          <motion.div
            className="progress-fill"
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>
    </motion.div>
  );
}
