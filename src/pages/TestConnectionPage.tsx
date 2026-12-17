import { CheckCircle2, Database, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { Card } from '../components/Card';
import { StatusDot } from '../components/StatusDot';
import { SectionTitle } from '../components/SectionTitle';
import { env, isSupabaseConfigured } from '../services/config';
import { deviceApi } from '../services/deviceApi';
import { testSupabaseConnection } from '../services/campusRepository';
import type { ConnectionState, StatusCheck } from '../types/domain';

const initialStatus: StatusCheck = {
  raspberryPi: 'disconnected',
  rfid: 'disconnected',
  fingerprint: 'disconnected',
  camera: 'disconnected',
  supabase: 'disconnected',
};

export function TestConnectionPage() {
  const [status, setStatus] = useState<StatusCheck>(initialStatus);
  const [running, setRunning] = useState(false);

  async function evaluate(check: () => Promise<boolean>): Promise<ConnectionState> {
    try {
      return (await check()) ? 'connected' : 'disconnected';
    } catch {
      return 'disconnected';
    }
  }

  async function runTests() {
    setRunning(true);
    setStatus({ raspberryPi: 'checking', rfid: 'checking', fingerprint: 'checking', camera: 'checking', supabase: 'checking' });
    const [raspberryPi, rfid, fingerprint, camera, supabase] = await Promise.all([
      evaluate(() => deviceApi.health()),
      evaluate(() => deviceApi.rfidStatus()),
      evaluate(() => deviceApi.fingerprintStatus()),
      evaluate(() => deviceApi.cameraStatus()),
      evaluate(() => testSupabaseConnection()),
    ]);
    setStatus({ raspberryPi, rfid, fingerprint, camera, supabase });
    setRunning(false);
  }

  return (
    <div className="page-container narrow">
      <SectionTitle icon={Database} title="Supabase" accent="Connection Test" subtitle="Verify Raspberry Pi, sensors, camera, and Supabase connectivity" centered />
      <button className="primary-btn centered-btn" type="button" onClick={runTests} disabled={running}><RefreshCw size={16} />{running ? 'Running Tests...' : 'Run Connection Test'}</button>
      <Card>
        <div className="card-head"><div><h3>Connection Status</h3><p className="muted">Raspberry Pi: {env.piApiBaseUrl}</p></div><StatusDot status={Object.values(status).every((item) => item === 'connected') ? 'connected' : 'disconnected'} /></div>
        <div className="test-list">
          <TestRow label="Raspberry Pi Backend" state={status.raspberryPi} />
          <TestRow label="RFID Status (MFRC522)" state={status.rfid} />
          <TestRow label="Fingerprint Status (R307)" state={status.fingerprint} />
          <TestRow label="Camera Status" state={status.camera} />
          <TestRow label="Supabase Status" state={status.supabase} />
        </div>
      </Card>
      <Card>
        <h3>Environment Configuration</h3>
        <p className="muted">Required environment variables</p>
        <div className="test-list">
          <EnvRow label="VITE_SUPABASE_URL" ok={Boolean(env.supabaseUrl)} />
          <EnvRow label="VITE_SUPABASE_ANON_KEY" ok={Boolean(env.supabaseAnonKey)} />
          <EnvRow label="Project Ref" ok={isSupabaseConfigured} value={env.supabaseUrl ? new URL(env.supabaseUrl).hostname.split('.')[0] : 'missing'} />
          <EnvRow label="VITE_PI_API_BASE_URL" ok={Boolean(env.piApiBaseUrl)} value={env.piApiBaseUrl} />
        </div>
      </Card>
      <Card>
        <h3>System Notes</h3>
        <ul className="plain-list">
          <li>Pi backend should expose /health, /rfid/read, /fingerprint/read, /camera/status, /video, and /video/capture.</li>
          <li>Face captures are uploaded to Supabase Storage bucket face-datasets under face-datasets/&lt;student_id&gt;/.</li>
          <li>Access logs are written to access_logs and duplicate entries are blocked before insert.</li>
        </ul>
      </Card>
    </div>
  );
}

function TestRow({ label, state }: { label: string; state: ConnectionState }) {
  return <div className="test-row"><span>{label}</span><StatusDot status={state} /></div>;
}

function EnvRow({ label, ok, value }: { label: string; ok: boolean; value?: string }) {
  return <div className="test-row"><span>{label}</span><span>{ok ? <><CheckCircle2 size={15} /> {value ?? 'Set'}</> : 'Missing'}</span></div>;
}
