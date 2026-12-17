import { GraduationCap, ShieldCheck, UserCheck, Zap } from 'lucide-react';
import { Card } from '../components/Card';
import { SectionTitle } from '../components/SectionTitle';

const accessCards = [
  {
    title: 'Student Access',
    icon: GraduationCap,
    points: ['Full authentication required for entry: RFID + Fingerprint + Face Recognition', 'Emergency mode available: Use any 2 methods up to 5 times per week', 'Exit requires only RFID scan for quick departure', 'All entry and exit activity automatically logged with timestamp', 'Real-time tracking of emergency mode usage'],
  },
  {
    title: 'Teacher Access',
    icon: UserCheck,
    points: ['Priority access with single authentication method', 'Choose any one: RFID, Fingerprint, or Face Recognition', 'No usage limits or restrictions', 'Quick entry and exit for convenience', 'Full access to all campus facilities'],
  },
  {
    title: 'Admin Control',
    icon: ShieldCheck,
    points: ['Real-time monitoring of all entry/exit activities', 'Access to comprehensive analytics and reports', 'Emergency mode usage tracking and oversight', 'System configuration and user management', 'Data export and historical record access'],
  },
];

export function RolesPage() {
  return (
    <div className="page-container">
      <SectionTitle title="Roles &" accent="Access Control" subtitle="Different access levels and authentication requirements for students, teachers, and administrators to ensure security and convenience." centered />
      <div className="role-grid">
        {accessCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title}>
              <Icon className="feature-icon" />
              <h3>{card.title}</h3>
              <ul className="bolt-list">{card.points.map((point) => <li key={point}><Zap size={16} />{point}</li>)}</ul>
            </Card>
          );
        })}
      </div>
      <h2 className="center-heading">Access Comparison</h2>
      <Card>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Feature</th><th>Student</th><th>Teacher</th><th>Admin</th></tr></thead>
            <tbody>
              <tr><td>Entry Authentication</td><td>3 methods</td><td>1 method</td><td>1 method</td></tr>
              <tr><td>Exit Authentication</td><td>RFID only</td><td>RFID only</td><td>RFID only</td></tr>
              <tr><td>Emergency Mode</td><td>5x/week</td><td>Unlimited</td><td>Unlimited</td></tr>
              <tr><td>Usage Limits</td><td>Yes</td><td>No</td><td>No</td></tr>
              <tr><td>Dashboard Access</td><td>View only</td><td>View only</td><td>Full access</td></tr>
              <tr><td>System Management</td><td>✕</td><td>✕</td><td>✓</td></tr>
            </tbody>
          </table>
        </div>
      </Card>
      <Card className="wide-note">
        <h3><Zap size={20} /> Security & Flexibility Balance</h3>
        <p>Students undergo full authentication to prevent unauthorized campus access, while teachers enjoy streamlined access for efficiency. Emergency mode provides necessary flexibility without compromising overall security.</p>
      </Card>
    </div>
  );
}
