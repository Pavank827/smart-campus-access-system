import { Database } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Card } from '../components/Card';
import { SectionTitle } from '../components/SectionTitle';
import { createManualLog } from '../services/campusRepository';
import type { AccessStatus, AccessType, AuthMethod, UserRole } from '../types/domain';

const methodOptions: Array<{ value: AuthMethod; label: string }> = [
  { value: 'rfid', label: 'RFID' },
  { value: 'fingerprint', label: 'Fingerprint' },
  { value: 'face', label: 'Face Recognition' },
];

interface DataEntryPageProps {
  onSaved: () => void;
}

export function DataEntryPage({ onSaved }: DataEntryPageProps) {
  const [fullName, setFullName] = useState('');
  const [campusId, setCampusId] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [status, setStatus] = useState<AccessStatus>('success');
  const [accessType, setAccessType] = useState<AccessType>('entry');
  const [methods, setMethods] = useState<AuthMethod[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
  if (accessType === 'exit') {
    setMethods(['rfid']);
    return;
  }

  if (role === 'student') {
    if (status === 'success') {
      setMethods(['rfid', 'fingerprint', 'face']);
    } else {
      setMethods([]);
    }
  } else {
    setMethods([]);
  }
}, [role, status, accessType]);

 function toggleMethod(method: AuthMethod) {
  // Exit -> RFID only
  if (accessType === 'exit') {
    setMethods(['rfid']);
    return;
  }

  // Teacher/Admin -> Only one method
  if (role === 'teacher' || role === 'admin') {
    setMethods([method]);
    return;
  }

  // Student Emergency -> Maximum 2 methods
  if (status === 'emergency') {
    setMethods((current) => {
      if (current.includes(method)) {
        return current.filter((m) => m !== method);
      }

      if (current.length >= 2) {
        return current;
      }

      return [...current, method];
    });
    return;
  }

  // Student Normal -> All 3 methods fixed
  setMethods(['rfid', 'fingerprint', 'face']);
}

  async function submit() {
    setMessage(null);
    setSaving(true);
    try {
      await createManualLog({ campusId, fullName, role, accessType, status, methods });
      setMessage('Access log record saved.');
      setFullName('');
      setCampusId('');
      setMethods([]);
      onSaved();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to save access log.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-container narrow">
      <SectionTitle icon={Database} title="Data" accent="Entry" subtitle="Add access information from admin or hardware device input" centered />
      <Card>
        <h3>Add Access Log Record</h3>
        <p className="muted">Admin entries use the same validation rules as hardware device events.</p>
        <div className="form-grid single">
          <label>Name *<input value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Enter student/teacher name" /></label>
          <label>ID *<input value={campusId} onChange={(event) => setCampusId(event.target.value)} placeholder="Enter student/teacher ID" /></label>
          <label>Role *<select value={role} onChange={(event) => setRole(event.target.value as UserRole)}><option value="student">Student</option><option value="teacher">Teacher</option></select></label>
      
<label>
  Status
  <input value="Success" readOnly />
</label>
          <label>
  Type *
  <select
    value={accessType}
    onChange={(event) => {
      const type = event.target.value as AccessType;
      setAccessType(type);

      if (type === 'exit') {
        setMethods(['rfid']);
      } else {
        setMethods([]);
      }
    }}
  >
    <option value="entry">Entry</option>
    <option value="exit">Exit</option>
  </select>
</label>
          <div>
            <span className="label-title">Authentication Methods *</span>
            <p className="muted">Select methods required for this record.</p>
            <div className="check-list">
              {methodOptions.map((item) => <label key={item.value}><input type="checkbox" checked={methods.includes(item.value)} onChange={() => toggleMethod(item.value)} />{item.label}</label>)}
            </div>
          </div>
          {message ? <div className={message.includes('saved') ? 'notice success' : 'notice error'}>{message}</div> : null}
          <button className="primary-btn" type="button" disabled={saving || !fullName || !campusId || methods.length === 0} onClick={submit}>{saving ? 'Saving...' : 'Add Access Log Record'}</button>
        </div>
      </Card>
    </div>
  );
}
