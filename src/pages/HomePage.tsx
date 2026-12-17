import { Camera, Fingerprint, Radio, Shield, Siren, Activity } from 'lucide-react';
import { Card } from '../components/Card';

interface HomePageProps {
  openDashboard: () => void;
}

export function HomePage({ openDashboard }: HomePageProps) {
  return (
    <>
      <section className="hero">
        <div className="hero-overlay">
          <h1>Smart Campus<br /><span>Access System</span></h1>
          <p className="hero-place">Amity University Bengaluru</p>
          <p>Advanced security system using RFID, fingerprint, and face recognition technologies for secure campus entry and exit tracking with real-time data integration.</p>
          <button className="primary-btn hero-btn" type="button" onClick={openDashboard}>Live Monitoring Dashboard</button>
        </div>
      </section>
      <section className="content-section">
        <h2>Key Features</h2>
        <p className="section-copy">Advanced security and flexibility for modern campus management</p>
        <div className="feature-grid">
          <Card><Shield className="feature-icon" /><h3>Multi-Layer Authentication</h3><p>Three-tier security with RFID, fingerprint, and face recognition for maximum protection.</p></Card>
          <Card><Siren className="feature-icon" /><h3>Emergency Mode</h3><p>Students can use any two authentication methods up to 5 times per week for flexibility.</p></Card>
          <Card><Activity className="feature-icon" /><h3>Real-Time Monitoring</h3><p>Live campus access tracking and instant data synchronization from hardware devices.</p></Card>
        </div>
      </section>
      <section className="content-section muted-band">
        <h2>Technology Stack</h2>
        <p className="section-copy">Built with hardware and cloud integration for reliable, secure, and efficient campus management.</p>
        <div className="tech-grid">
          <Card><Radio size={22} /><h3>RFID Technology</h3><p>Contactless identification for quick and convenient access.</p></Card>
          <Card><Fingerprint size={22} /><h3>Biometric Security</h3><p>Fingerprint and facial recognition for enhanced security.</p></Card>
          <Card><Camera size={22} /><h3>Cloud Integration</h3><p>Real-time data synchronization and monitoring using Supabase.</p></Card>
        </div>
      </section>
    </>
  );
}
