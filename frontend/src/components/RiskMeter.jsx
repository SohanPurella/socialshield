import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

function riskColor(score) {
  if (score < 0.30) return { main: '#22C55E', label: 'Low Risk'      };
  if (score < 0.60) return { main: '#F59E0B', label: 'Medium Risk'   };
  if (score < 0.80) return { main: '#F97316', label: 'High Risk'     };
  return              { main: '#E53935', label: 'Critical Risk'  };
}

export default function RiskMeter({ score = 0, size = 180 }) {
  const canvasRef = useRef(null);
  const { main, label } = riskColor(score);
  const cx = size / 2;
  const cy = size / 2;
  const R  = size / 2 - 18;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);

    const START = Math.PI * 0.75;
    const SPAN  = Math.PI * 1.5;

    /* track */
    ctx.beginPath();
    ctx.arc(cx, cy, R, START, START + SPAN);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth   = 8;
    ctx.lineCap     = 'round';
    ctx.stroke();

    /* filled arc */
    if (score > 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, R, START, START + SPAN * score);
      ctx.strokeStyle = main;
      ctx.lineWidth   = 8;
      ctx.lineCap     = 'round';
      ctx.shadowColor = main;
      ctx.shadowBlur  = 12;
      ctx.stroke();
      ctx.shadowBlur  = 0;
    }

    /* needle */
    const na = START + SPAN * score;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(na) * (R - 18), cy + Math.sin(na) * (R - 18));
    ctx.strokeStyle = main;
    ctx.lineWidth   = 2;
    ctx.stroke();

    /* centre dot */
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fillStyle   = main;
    ctx.fill();
  }, [score, size, main, cx, cy, R]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <canvas ref={canvasRef} width={size} height={size} />
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          paddingTop: size * 0.12,
        }}>
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 180 }}
            style={{ textAlign: 'center' }}
          >
            <div style={{
              fontFamily: 'Syne', fontSize: size * 0.2, fontWeight: 800,
              color: main, lineHeight: 1,
            }}>
              {Math.round(score * 100)}%
            </div>
            <div style={{
              fontFamily: 'DM Sans', fontSize: size * 0.07, color: 'var(--soft)',
              marginTop: 4, fontWeight: 500,
            }}>
              {label}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
