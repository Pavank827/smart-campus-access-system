import { useState } from 'react';
import { Layout } from './components/Layout';
import { useCampusData } from './hooks/useCampusData';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { BiometricRegistrationPage } from './pages/BiometricRegistrationPage';
import { DashboardPage } from './pages/DashboardPage';
import { DataEntryPage } from './pages/DataEntryPage';
import { HomePage } from './pages/HomePage';
import { RolesPage } from './pages/RolesPage';
import { TestConnectionPage } from './pages/TestConnectionPage';
import type { PageKey } from './types/navigation';

export default function App() {
  const [activePage, setActivePage] = useState<PageKey>('home');
  const data = useCampusData();

  return (
    <Layout activePage={activePage} onNavigate={setActivePage}>
      {activePage === 'home' ? <HomePage openDashboard={() => setActivePage('dashboard')} /> : null}
      {activePage === 'roles' ? <RolesPage /> : null}
      {activePage === 'dashboard' ? <DashboardPage stats={data.stats} logs={data.logs} users={data.users} emergency={data.emergency} loading={data.loading} error={data.error} /> : null}
      {activePage === 'data-entry' ? <DataEntryPage onSaved={data.refresh} /> : null}
      {activePage === 'biometric' ? <BiometricRegistrationPage users={data.users} onChanged={data.refresh} /> : null}
      {activePage === 'analytics' ? <AnalyticsPage
  logs={data.logs}
  users={data.users}
  emergency={data.emergency}
/> : null}
      {activePage === 'test' ? <TestConnectionPage /> : null}
    </Layout>
  );
}
