import { BarChart3 } from 'lucide-react';
import { Card } from '../components/Card';
import { SectionTitle } from '../components/SectionTitle';
import { BarChart } from '../components/charts/BarChart';
import { PieChart } from '../components/charts/PieChart';
import { countSeries, peopleInside } from '../services/campusRepository';
import type { AccessLog, CampusUser } from '../types/domain';
import type { EmergencyUsage } from '../types/domain';

interface AnalyticsPageProps {
  logs: AccessLog[];
  users: CampusUser[];
  emergency: EmergencyUsage[];
}

export function AnalyticsPage({
  logs,
  users,
  emergency,
}: AnalyticsPageProps) {

  console.log("Emergency prop:", emergency);

  const today = new Date().toISOString().split("T")[0];

const todayLogs = logs.filter((log) =>
  log.created_at.startsWith(today)
);

  const roleData = [
  {
    label: 'Students',
    value: emergency.reduce(
  (total, row) => total + row.usage_count,
  0
),
  },
  {
    label: 'Teachers',
    value: logs.filter(
      (log) => log.role.toLowerCase() === 'teacher'
    ).length,
  },
];

  // Access Status Overview
  const accessStatusData = [
    {
      label: 'Normal',
      value: todayLogs.filter(
        (log) =>
          log.status.toLowerCase() === 'success' ||
          log.status.toLowerCase() === 'normal'
      ).length,
    },
   {
  label: 'Emergency',
  value: emergency.reduce(
    (total, row) => total + row.usage_count,
    0
  ),
},
    {
      label: 'Failed',
      value: todayLogs.filter(
        (log) => log.status.toLowerCase() === 'failed'
      ).length,
    },
  ];

const insideData = peopleInside(todayLogs, users);

  return (
    <div className="page-container">

      <SectionTitle
        icon={BarChart3}
        title="Analytics"
        accent="Dashboard"
        subtitle="Comprehensive campus access analytics and insights"
      />

      <div className="analytics-grid">

        <Card>
          <h3>Role Distribution</h3>
          <p className="muted">
            Breakdown of campus users by role
          </p>
          <PieChart data={roleData} />
        </Card>

        <Card>
          <h3>Access Status Overview</h3>
          <p className="muted">
            Normal, Emergency and Failed Access Attempts
          </p>
          <PieChart data={accessStatusData} />
        </Card>

        <Card>
  <h3>Daily Access</h3>
  <p className="muted">Today's campus entries and exits</p>
  <PieChart data={countSeries(todayLogs, 'entry_exit')} />
</Card>

       <Card>
  <h3>Campus Occupancy</h3>
  <p className="muted">
  Real-time campus occupancy status
</p>
  <PieChart data={insideData} />

  <div className="mt-4 space-y-2">
  <p><strong>Total Registered Users:</strong> {users.length}</p>
  <p><strong>Inside Campus:</strong> {insideData[0].value}</p>
  <p><strong>Outside Campus:</strong> {insideData[1].value}</p>
</div>
</Card>

      </div>
    </div>
  );
}
