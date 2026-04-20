import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, XCircle, Info } from 'lucide-react';
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell,
} from 'recharts';
import RiskMeter from './RiskMeter';

const TT = (props) => (
  <Tooltip
    contentStyle={{
      background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 8, color: '#e0e0e0',
      fontFamily: 'JetBrains Mono', fontSize: 11,
    }}
    {...props}
  />
);

const Metric = ({ label, value, danger }) => (
  <div style={{
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '10px 14px', borderRadius: 8,
    background: 'rgba(255,255,255,0.03)',
    border: `1px solid ${danger ? 'rgba(229,57,53,0.2)' : 'rgba(255,255,255,0.06)'}`,
  }}>
    <span style={{ fontFamily: 'DM Sans', fontSize: 13, color: 'var(--soft)' }}>{label}</span>
    <span style={{ fontFamily: 'JetBrains Mono', fontSize: 12, fontWeight: 500,
      color: danger ? '#E53935' : '#22C55E' }}>{value}</span>
  </div>
);

export default function ResultCard({ result }) {
  if (!result) return null;
  const { prediction, probability: score, risk_level, details, username } = result;
  const isFake  = prediction === 'Fake';
  const primary = isFake ? '#E53935' : '#22C55E';

  const radarData = [
    { subject: 'Profile',    value: Math.round((details.profile_score    ?? 0) * 100) },
    { subject: 'Activity',   value: Math.round((details.activity_score   ?? 0) * 100) },
    { subject: 'Followers',  value: Math.round((details.follower_score   ?? 0) * 100) },
    { subject: 'Engagement', value: Math.round((details.engagement_score ?? 0) * 100) },
    { subject: 'Text',       value: Math.round((details.text_score       ?? 0) * 100) },
    { subject: 'Behaviour',  value: Math.round((details.behavior_score   ?? 0) * 100) },
  ];

  const modelData = [
    { name: 'Feature',  score: Math.round((details.feature_model_score  ?? 0) * 100), color: '#E53935' },
    { name: 'Activity', score: Math.round((details.activity_model_score ?? 0) * 100), color: '#F97316' },
    { name: 'LLM Text', score: Math.round((details.text_model_score     ?? 0) * 100), color: '#F59E0B' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{ maxWidth: 900, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}
    >
      {/* Demo banner */}
      {result.demo_mode && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '10px 14px', borderRadius: 8,
          background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)',
        }}>
          <Info size={14} style={{ color: '#F59E0B', flexShrink: 0 }} />
          <span style={{ fontFamily: 'DM Sans', fontSize: 12, color: '#F59E0B' }}>
            Demo mode — connect backend for live analysis
          </span>
        </div>
      )}

      {/* Header */}
      <div className="card" style={{ padding: '1.75rem', border: `1px solid ${primary}20` }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}
          className="md:flex-row">
          <RiskMeter score={score} size={180} />

          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 10 }}>
              {isFake
                ? <XCircle    size={24} style={{ color: primary }} />
                : <CheckCircle size={24} style={{ color: primary }} />
              }
              <h2 style={{
                fontFamily: 'Syne', fontWeight: 800, fontSize: 22, color: primary,
                letterSpacing: '-0.02em', margin: 0,
              }}>
                {isFake ? 'Fake Account' : 'Real Account'}
              </h2>
            </div>
            <p style={{ fontFamily: 'JetBrains Mono', fontSize: 12, color: 'var(--soft)', marginBottom: 16 }}>
              @{username}
            </p>

            {/* 3 chips */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
              {[
                { label: 'Fake Prob.',  value: `${Math.round(score * 100)}%`,
                  color: isFake ? '#E53935' : '#22C55E' },
                { label: 'Risk Level',  value: risk_level,
                  color: risk_level==='Critical'?'#E53935':risk_level==='High'?'#F97316':risk_level==='Medium'?'#F59E0B':'#22C55E' },
                { label: 'Signals',     value: `${details.signals?.length ?? 0}`,
                  color: (details.signals?.length ?? 0) > 0 ? '#E53935' : '#22C55E' },
              ].map((c, i) => (
                <div key={i} style={{
                  textAlign: 'center', padding: '12px 8px', borderRadius: 10,
                  background: `${c.color}0d`, border: `1px solid ${c.color}20`,
                }}>
                  <div style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 800, color: c.color }}>{c.value}</div>
                  <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--muted)', marginTop: 3 }}>{c.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="card" style={{ padding: '1.5rem' }}>
          <p className="section-label">Threat Profile</p>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.06)" />
              <PolarAngleAxis dataKey="subject"
                tick={{ fill: 'var(--soft)', fontSize: 10, fontFamily: 'DM Sans' }} />
              <Radar dataKey="value" stroke={primary} fill={primary} fillOpacity={0.12} strokeWidth={1.5} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="card" style={{ padding: '1.5rem' }}>
          <p className="section-label">Model Scores</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={modelData} barSize={28} layout="vertical">
              <XAxis type="number" domain={[0,100]}
                tick={{ fill: 'var(--soft)', fontSize: 10, fontFamily: 'JetBrains Mono' }} />
              <YAxis type="category" dataKey="name" width={66}
                tick={{ fill: 'var(--soft)', fontSize: 10, fontFamily: 'DM Sans' }} />
              <TT />
              <Bar dataKey="score" radius={[0,4,4,0]}>
                {modelData.map((m, i) => <Cell key={i} fill={m.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Signals */}
      <div className="card" style={{ padding: '1.5rem' }}>
        <p className="section-label">
          Suspicious Signals
          <span style={{ color: isFake ? '#E53935' : '#22C55E', marginLeft: 6 }}>
            ({details.signals?.length ?? 0})
          </span>
        </p>
        {(details.signals?.length ?? 0) === 0
          ? <p style={{ fontFamily: 'DM Sans', fontSize: 14, color: '#22C55E' }}>
              ✓ No suspicious signals detected.
            </p>
          : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(250px,1fr))', gap: 8 }}>
              {details.signals.map((s, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '9px 12px', borderRadius: 8,
                    background: 'rgba(229,57,53,0.05)',
                    border: '1px solid rgba(229,57,53,0.15)',
                  }}
                >
                  <AlertTriangle size={12} style={{ color: '#E53935', flexShrink: 0 }} />
                  <span style={{ fontFamily: 'DM Sans', fontSize: 12, color: '#fca5a5' }}>{s}</span>
                </motion.div>
              ))}
            </div>
          )
        }
      </div>

      {/* Metrics grid */}
      <div className="card" style={{ padding: '1.5rem' }}>
        <p className="section-label">Account Metrics</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(190px,1fr))', gap: 8 }}>
          <Metric label="Engagement Rate"  value={details.engagement_rate ?? 'N/A'}               danger={details.low_engagement} />
          <Metric label="Follower Ratio"   value={details.followers_ratio ?? 'N/A'}                danger={details.suspicious_ratio} />
          <Metric label="Spam in Bio"      value={details.spam_bio       ? 'Detected' : 'Clean'}  danger={details.spam_bio} />
          <Metric label="Profile Picture"  value={details.has_profile_pic ? 'Yes' : 'No'}          danger={!details.has_profile_pic} />
          <Metric label="Account Age"      value={details.account_age    ?? 'Unknown'}             danger={details.new_account} />
          <Metric label="Spam Comments"    value={details.spam_comments  ? 'Detected' : 'Clean'}  danger={details.spam_comments} />
        </div>
      </div>

      {/* AI Explanation */}
      <div className="card" style={{ padding: '1.5rem', border: '1px solid rgba(229,57,53,0.15)' }}>
        <p className="section-label">AI Explanation</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {(details.explanation ?? []).map((line, i) => (
            <p key={i} style={{ fontFamily: 'JetBrains Mono', fontSize: 12, color: 'var(--soft)', lineHeight: 1.7 }}>
              {line}
            </p>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
