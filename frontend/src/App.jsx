import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar           from './components/Navbar';
import ParticleBackground from './components/ParticleBackground';
import Home             from './pages/Home';
import Checker          from './pages/Checker';
import Dashboard        from './pages/Dashboard';
import About            from './pages/About';

function App() {
  return (
    <Router>
      <div className="min-h-screen" style={{ backgroundColor: '#030712' }}>
        {/* Fixed particle canvas behind everything */}
        <ParticleBackground />

        {/* All page content sits above particles */}
        <div className="relative z-10">
          <Navbar />
          <Routes>
            <Route path="/"          element={<Home />}      />
            <Route path="/checker"   element={<Checker />}   />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/about"     element={<About />}     />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
