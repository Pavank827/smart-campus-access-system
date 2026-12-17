import { Activity, BarChart3, Database, Home, KeyRound, LayoutDashboard, Shield, UserPlus } from 'lucide-react';
import type { ReactNode } from 'react';
import type { PageKey } from '../types/navigation';

const nav = [
  { key: 'home', label: 'Home', icon: Home },
  { key: 'roles', label: 'Roles', icon: Shield },
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'data-entry', label: 'Data Entry', icon: Database },
  { key: 'biometric', label: 'Biometric Registration', icon: UserPlus },
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
  { key: 'test', label: 'Test Connection', icon: Activity },
] satisfies Array<{ key: PageKey; label: string; icon: typeof Home }>;

interface LayoutProps {
  activePage: PageKey;
  onNavigate: (page: PageKey) => void;
  children: ReactNode;
}

export function Layout({ activePage, onNavigate, children }: LayoutProps) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" type="button" onClick={() => onNavigate('home')}>
          <span className="brand-mark">S</span>
          <span>Smart Campus<br />Access System</span>
        </button>
        <nav className="nav-tabs" aria-label="Main navigation">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.key} className={activePage === item.key ? 'nav-tab active' : 'nav-tab'} type="button" onClick={() => onNavigate(item.key)} title={item.label}>
                <Icon size={15} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </header>
      <main>{children}</main>
      <div className="made-by"><KeyRound size={13} /> by MeDo <span>×</span></div>
    </div>
  );
}
