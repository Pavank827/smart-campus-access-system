import { Activity, AlertTriangle, DoorClosed, DoorOpen, GraduationCap, Users } from 'lucide-react';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { LoadingError } from '../components/LoadingError';
import { SectionTitle } from '../components/SectionTitle';
import type { AccessLog, CampusUser, DashboardStats, EmergencyUsage } from '../types/domain';
import { formatDateTime } from '../utils/date';

interface DashboardPageProps {
  stats: DashboardStats;
  logs: AccessLog[];
  users: CampusUser[];
  emergency: EmergencyUsage[];
  loading: boolean;
  error: string | null;
}

export function DashboardPage({
  stats,
  logs,
  users,
  emergency,
  loading,
  error,
}: DashboardPageProps) {
  return (
    <div className="page-container">
      <SectionTitle
        title="Live"
        accent="Dashboard"
        subtitle="Real-time Entry Exit monitoring and system analytics"
      />

      <LoadingError loading={loading} error={error} />

      <div className="stat-grid">
        <StatCard
          title="Total Students"
          value={stats.totalStudents}
          note="Registered students"
          icon={GraduationCap}
        />

        <StatCard
          title="Total Teachers"
          value={stats.totalTeachers}
          note="Registered teachers"
          icon={Users}
        />

        <StatCard
          title="Today's Entries"
          value={stats.entriesToday}
          note="Successful campus entries"
          icon={DoorOpen}
        />

        <StatCard
          title="Today's Exits"
          value={stats.exitsToday}
          note="RFID exits logged"
          icon={DoorClosed}
        />

        <StatCard
          title="People Inside Campus"
          value={stats.peopleInside}
          note="Latest entry without exit"
          icon={Activity}
        />

        <StatCard
          title="Emergency Used"
          value={stats.emergencyUsesToday}
          note="Emergency entries today"
          icon={AlertTriangle}
        />
      </div>

      <Card>

        <h3>Recent Entry Exit Logs</h3>

        <div className="table-wrap">
          <table>

            <thead>
              <tr>
                <th>Name</th>
                <th>ID</th>
                <th>Time</th>
                <th>Status</th>
                <th>Type</th>
                <th>Methods</th>
              </tr>
            </thead>

            <tbody>

              {logs.slice(0, 8).map((log) => (

                <tr key={log.id}>

                  <td>{log.name}</td>

                  <td>{log.student_id}</td>

                  <td>{formatDateTime(log.created_at)}</td>

                  <td>
                    <Badge
                      tone={
                        log.status === 'failed'
                          ? 'red'
                          : log.status === 'emergency'
                          ? 'purple'
                          : 'green'
                      }
                    >
                      {log.status}
                    </Badge>
                  </td>

                  <td>
                    <Badge tone="muted">
                      {log.entry_exit}
                    </Badge>
                  </td>

                  <td>
                    {Array.isArray(log.authentication_methods)
                      ? log.authentication_methods.join(', ')
                      : String(log.authentication_methods)
                          .replace(/\[|\]|"/g, '')
                          .replace(/,/g, ', ')
                          .replace(/\+/g, ', ')}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>
        </div>


        <h3>Emergency Usage Per Student</h3>

        <div className="table-wrap">
          <table>

            <thead>
              <tr>
                <th>Name</th>
                <th>Student ID</th>
                <th>Emergency Used</th>
                <th>Remaining</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {Array.from(
  new Map(
    emergency.map((item) => [item.student_id, item])
  ).values()
).map((usage) => {

                  const used = usage.usage_count;
                  const limit = usage.limit;
                  return (
                    <tr key={usage.student_id}>

                      <td>{usage.student_name}</td>

                      <td>{usage.student_id}</td>

                      <td>
                        {used}/{limit}
                      </td>

                      <td>
                        {Math.max(limit - used, 0)}
                      </td>

                      <td>
                        <Badge tone={used >= limit ? "red" : "green"}>
                          {used >= limit
                            ? "Limit Reached"
                            : "Active"}
                        </Badge>
                      </td>

                    </tr>
                  );
                })}

            </tbody>

          </table>
        </div>

      </Card>

    </div>
  );
}

interface StatCardProps {
  title: string;
  value: number;
  note: string;
  icon: typeof Activity;
}

function StatCard({
  title,
  value,
  note,
  icon: Icon,
}: StatCardProps) {
  return (
    <Card className="stat-card">
      <div>
        <p>{title}</p>
        <strong>{value}</strong>
        <small>{note}</small>
      </div>

      <Icon size={20} />
    </Card>
  );
}