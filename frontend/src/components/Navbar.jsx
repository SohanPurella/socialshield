import React, { useState, useEffect } from 'react';
import { Link, useLocation }           from 'react-router-dom';
import { motion, AnimatePresence }     from 'framer-motion';
import { Shield, Menu, X }             from 'lucide-react';

const LINKS = [
  { path: '/',          label: 'Home'      },
  { path: '/checker',   label: 'Analyzer'  },
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/about',     label: 'Tech'      },
];

export default function Navbar() {
  const [open,     setOpen]     = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => { setOpen(false); }, [location.pathname]);

  const isActive = (p) => location.pathname === p;

  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0,   opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
        background:   scrolled ? 'rgba(8,8,8,0.92)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(255,255,255,0.07)' : 'none',
        transition: 'background 0.35s ease, border-color 0.35s ease',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>

          {/* Logo */}
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: 'var(--red)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Shield size={16} color="#fff" strokeWidth={2.5} />
            </div>
            <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 16, color: '#fff', letterSpacing: '-0.02em' }}>
              Social<span style={{ color: 'var(--red)' }}>Shield</span>
            </span>
          </Link>

          {/* Desktop links */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }} className="hidden md:flex">
            {LINKS.map(link => (
              <Link
                key={link.path}
                to={link.path}
                style={{
                  padding: '7px 16px', fontSize: 14, fontWeight: 500,
                  textDecoration: 'none', borderRadius: 8,
                  fontFamily: 'DM Sans',
                  color:      isActive(link.path) ? '#fff' : 'var(--soft)',
                  background: isActive(link.path) ? 'rgba(255,255,255,0.07)' : 'transparent',
                  transition: 'color 0.2s, background 0.2s',
                }}
                onMouseEnter={e => { if (!isActive(link.path)) e.target.style.color = '#fff'; }}
                onMouseLeave={e => { if (!isActive(link.path)) e.target.style.color = 'var(--soft)'; }}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Link to="/checker" style={{ textDecoration: 'none' }}>
              <button className="btn-primary" style={{ padding: '9px 20px', fontSize: 13 }}>
                Scan Account
              </button>
            </Link>
          </div>

          {/* Hamburger */}
          <button
            onClick={() => setOpen(o => !o)}
            className="md:hidden"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#fff', padding: 4 }}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0  }}
            exit  ={{ opacity: 0, y: -8  }}
            style={{
              background: 'rgba(8,8,8,0.98)', backdropFilter: 'blur(20px)',
              borderBottom: '1px solid rgba(255,255,255,0.07)',
              padding: '1rem 1.5rem',
            }}
          >
            {LINKS.map((link, i) => (
              <motion.div key={link.path}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link to={link.path} style={{
                  display: 'block', padding: '12px 0',
                  fontFamily: 'DM Sans', fontSize: 15, fontWeight: 500,
                  textDecoration: 'none',
                  color: isActive(link.path) ? '#fff' : 'var(--soft)',
                  borderBottom: '1px solid rgba(255,255,255,0.05)',
                }}>
                  {link.label}
                </Link>
              </motion.div>
            ))}
            <div style={{ marginTop: 12 }}>
              <Link to="/checker" style={{ textDecoration: 'none' }}>
                <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  Scan Account
                </button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
