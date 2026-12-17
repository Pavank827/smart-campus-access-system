import { supabase } from "../services/supabase";
import { Camera, Fingerprint, IdCard, ImagePlus, Save, Search, Shield, Trash2, UserRound, Users, WifiOff } from 'lucide-react';
import { useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { SectionTitle } from '../components/SectionTitle';
import { createUser, deleteUser, updateUser, uploadFaceDataset } from '../services/campusRepository';
import { deviceApi } from '../services/deviceApi';
import type { CampusUser, RegistrationDraft, UserRole } from '../types/domain';
import { formatDate } from '../utils/date';

type RegistrationTab = 'details' | 'rfid' | 'fingerprint' | 'face' | 'users';

interface BiometricRegistrationPageProps {
  users: CampusUser[];
  onChanged: () => void;
}

const emptyDraft: RegistrationDraft = {
  campusId: '',
  fullName: '',
  role: 'student',
  rfidUid: '',
  fingerprintId: '',
  faceImageUrl: ''
};

export function BiometricRegistrationPage({ users, onChanged }: BiometricRegistrationPageProps) {
  const [tab, setTab] = useState<RegistrationTab>('details');
  const [draft, setDraft] = useState<RegistrationDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [captureCount, setCaptureCount] = useState(0);
  const [uploadCount, setUploadCount] = useState(0);
  const [cameraConnected, setCameraConnected] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const filteredUsers = useMemo(() => users.filter((user) => {
    const text = `${user.student_id} ${user.name} ${user.rfid_uid ?? ''} ${user.fingerprint_id ?? ''}`.toLowerCase();
    return text.includes(search.toLowerCase()) && (roleFilter === 'all' || user.role === roleFilter);
  }), [roleFilter, search, users]);

  const canRegister = draft.campusId && draft.fullName && draft.rfidUid && draft.fingerprintId && draft.faceImageUrl;

  async function readRfid() {
    setBusy(true);
    setMessage(null);
    try {
      const reading = await deviceApi.readRfid();
      if (supabase) {
      const { data } = await supabase
       .from("users")
       .select("*")
       .eq("rfid_uid", reading.value)
       .maybeSingle();

       console.log("RFID Read:", reading.value);
       console.log("Supabase Result:", data);


       if (data) {
  setDraft((current) => ({
    ...current,
    rfidUid: "",
  }));

  setMessage("⚠ RFID card is already registered.");
  return;
}

      }
    setDraft((current) => ({ ...current, rfidUid: reading.value }));
setMessage(`RFID UID received from ${reading.source}.`);
setTab('fingerprint');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to read RFID.');
    } finally {
      setBusy(false);
    }
  }

  async function readFingerprint() {
  setBusy(true);
  setMessage(null);
  try {
    const reading = await deviceApi.enrollFingerprint(draft.campusId);

    if (supabase) {
  const { data } = await supabase
    .from("users")
    .select("*")
    .eq("fingerprint_id", reading.value)
    .maybeSingle();

  if (data) {
   setDraft((current) => ({
  ...current,
  fingerprintId: "",
}));

    setMessage("⚠ Fingerprint ID is already registered.");
    return;
  }
}
    
    setDraft((current) => ({ ...current, fingerprintId: reading.value }));
    setMessage(`Fingerprint ID received from ${reading.source}.`);
    setTab('face');
  } catch (error) {
    setMessage(error instanceof Error ? error.message : 'Unable to read fingerprint.');
  } finally {
    setBusy(false);
  }
}

  async function connectCamera() {
    setMessage(null);
    try {
      const connected = await deviceApi.cameraStatus();
      setCameraConnected(connected);
      setMessage(connected ? 'Camera connected.' : 'Camera disconnected.');
    } catch (error) {
      setCameraConnected(false);
      setMessage(error instanceof Error ? error.message : 'Camera unreachable.');
    }
  }

  async function captureFaces() {
  if (!draft.campusId) {
    setMessage('Complete Step 1 before capturing face images.');
    return;
  }
  setBusy(true);
  setCaptureCount(0);
  setUploadCount(0);
  setMessage(null);
  try {

    const captureAnimation = setInterval(() => {
  setCaptureCount((count) => {
    if (count >= 15) {
      clearInterval(captureAnimation);
      return 15;
    }
    return count + 1;
  });
}, 1000);

    const result = await deviceApi.captureFaceDataset(draft.campusId);


    clearInterval(captureAnimation);

for (let i = 1; i <= 15; i++) {
  setUploadCount(i);
  await new Promise((resolve) => setTimeout(resolve, 150));
}

    setDraft((current) => ({
      ...current,
      faceImageUrl: result.face_image_url,
    }));
    setMessage(result.message ?? 'Face dataset captured successfully.');
  } catch (error) {
    setMessage(error instanceof Error ? error.message : 'Face capture failed.');
  } finally {
    setBusy(false);
  }
}

async function saveUser() {
  setBusy(true);
  setMessage(null);
  try {
    const payload = {
      student_id: draft.campusId,
      name: draft.fullName,
      role: draft.role,
      rfid_uid: draft.rfidUid,
      fingerprint_id: draft.fingerprintId,
      face_id: null,
      active_status: "active",
      face_image_url: draft.faceImageUrl,
      face_registered: true,
    };
    if (editingId) {
      await updateUser(editingId, payload);
      setMessage('User updated.');
    } else {
      await deviceApi.registerUser(payload);
      setMessage('User registered.');
    }
    setDraft(emptyDraft);
    setEditingId(null);
    setTab('users');
    onChanged();
  } catch (error) {
    setMessage(error instanceof Error ? error.message : 'Unable to save user.');
  } finally {
    setBusy(false);
  }
}

  async function removeUser(user: CampusUser) {
    setBusy(true);
    setMessage(null);
    try {
      await deleteUser(user.id);
      setMessage('User deleted.');
      onChanged();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to delete user.');
    } finally {
      setBusy(false);
    }
  }

  function editUser(user: CampusUser) {
    setEditingId(user.id);
    setDraft({
  campusId: user.student_id,
  fullName: user.name,
  role: user.role,
  rfidUid: user.rfid_uid ?? '',
  fingerprintId: user.fingerprint_id ?? '',
  faceImageUrl: user.face_image_url ?? ''
});
    setTab('details');
  }

  return (
    <div className="page-container">
      <SectionTitle icon={Shield} title="Biometric" accent="Registration" subtitle="Manage users and biometric enrollments" />
      <div className="sub-tabs">
        <Tab id="details" tab={tab} setTab={setTab} icon={UserRound} label="User Details" />
        <Tab id="rfid" tab={tab} setTab={setTab} icon={IdCard} label="RFID" />
        <Tab id="fingerprint" tab={tab} setTab={setTab} icon={Fingerprint} label="Fingerprint" />
        <Tab id="face" tab={tab} setTab={setTab} icon={ImagePlus} label="Face Dataset" />
        <Tab id="users" tab={tab} setTab={setTab} icon={Users} label="Registered Users" />
      </div>
      {message ? <div className={message.includes('Unable') || message.includes('failed') || message.includes('unreachable') ? 'notice error' : 'notice success'}>{message}</div> : null}
      {tab === 'details' ? <DetailsTab draft={draft} setDraft={setDraft} next={() => setTab('rfid')} editing={Boolean(editingId)} /> : null}
      {tab === 'rfid' ? (
  <DeviceTab
    title="Step 2 - RFID Card Registration"
    icon={IdCard}
    value={draft.rfidUid}
    placeholder="Auto-filled when card is detected by Pi"
    button="Read RFID"
    onRead={readRfid}
    busy={busy}
    disabled={!draft.campusId}
  />
) : null}
      {tab === 'fingerprint' ? <DeviceTab title="Step 3 - Fingerprint Registration" icon={Fingerprint} value={draft.fingerprintId} placeholder="Auto-filled after finger is placed on sensor" button="Read Fingerprint" onRead={readFingerprint} busy={busy} disabled={!draft.campusId}/> : null}
      {tab === 'face' ? <FaceTab draft={draft} cameraConnected={cameraConnected} captureCount={captureCount} uploadCount={uploadCount} busy={busy} connectCamera={connectCamera} captureFaces={captureFaces} saveUser={saveUser} canRegister={Boolean(canRegister)} /> : null}
      {tab === 'users' ? <UsersTab users={filteredUsers} search={search} roleFilter={roleFilter} setSearch={setSearch} setRoleFilter={setRoleFilter} onEdit={editUser} onDelete={removeUser} /> : null}
    </div>
  );
}

function Tab({ id, tab, setTab, icon: Icon, label }: { id: RegistrationTab; tab: RegistrationTab; setTab: (tab: RegistrationTab) => void; icon: typeof UserRound; label: string }) {
  return <button className={tab === id ? 'sub-tab active' : 'sub-tab'} type="button" onClick={() => setTab(id)}><Icon size={15} />{label}</button>;
}

function DetailsTab({ draft, setDraft, next, editing }: { draft: RegistrationDraft; setDraft: Dispatch<SetStateAction<RegistrationDraft>>; next: () => void; editing: boolean }) {
  return <Card><h3>Step 1 - User Details</h3><p className="muted">Enter the new user's information. Nothing is saved until the final step.</p><div className="form-grid single"><label>User ID *<input value={draft.campusId} onChange={(event) => setDraft((current) => ({ ...current, campusId: event.target.value }))} placeholder="e.g., A001 or T001" /></label><label>Full Name *<input value={draft.fullName} onChange={(event) => setDraft((current) => ({ ...current, fullName: event.target.value }))} placeholder="Enter full name" /></label><label>Role *<select value={draft.role} onChange={(event) => setDraft((current) => ({ ...current, role: event.target.value as UserRole }))}><option value="student">Student</option><option value="teacher">Teacher</option></select></label><button className="primary-btn" type="button" disabled={!draft.campusId || !draft.fullName} onClick={next}>{editing ? 'Continue Editing' : 'Add User'}</button></div></Card>;
}

function DeviceTab({
  title,
  icon: Icon,
  value,
  placeholder,
  button,
  onRead,
  busy,
  disabled
}: {
  title: string;
  icon: typeof IdCard;
  value: string;
  placeholder: string;
  button: string;
  onRead: () => void;
  busy: boolean;
  disabled: boolean;
}) {
  return <Card><h3><Icon size={18} /> {title}</h3><p className="muted">Assign hardware identity to the selected user. Data is saved after Step 5.</p><div className="form-grid single">{disabled ? <div className="notice">Please complete Step 1 (User Details) first.</div> : null}<label>Detected Value<input value={value} readOnly placeholder={placeholder} /></label><button className="primary-btn" type="button" disabled={busy || disabled} onClick={onRead}>{busy ? 'Reading...' : button}</button></div></Card>;
}

function FaceTab({ draft, cameraConnected, captureCount, uploadCount, busy, connectCamera, captureFaces, saveUser, canRegister }: { draft: RegistrationDraft; cameraConnected: boolean; captureCount: number; uploadCount: number; busy: boolean; connectCamera: () => void; captureFaces: () => void; saveUser: () => void; canRegister: boolean }) {
  return (
    <Card>
      <h3><Camera size={18} /> Step 4 - Face Registration</h3>

      <p className="muted">
        Start the Raspberry Pi camera and capture face images for user registration.
      </p>

      {!draft.campusId ? (
        <div className="notice">
          Please complete Step 1 (User Details) first.
        </div>
      ) : null}

      <h4>Camera Preview - Live Stream</h4>

      <div className="camera-preview">
        {cameraConnected ? (
          <img
            src={deviceApi.streamUrl()}
            alt="Live Raspberry Pi camera stream"
          />
        ) : (
          <div>
            <WifiOff size={34} />
            <strong>Camera Unreachable</strong>
            <span>Connect camera to load the MJPEG stream.</span>
          </div>
        )}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          marginTop: "12px",
          marginBottom: "20px",
        }}
      >
        <button
          className="secondary-btn"
          type="button"
          onClick={connectCamera}
        >
          Connect Camera
        </button>
      </div>

      <Progress label="Capture Progress" value={captureCount} max={15} />
      <Progress label="Upload Progress" value={uploadCount} max={15} />

      <button
        className="success-btn"
        type="button"
        disabled={busy || !draft.campusId}
        onClick={captureFaces}
      >
        {busy ? "Capturing..." : "Capture Face Images"}
      </button>

      <div className="check-panel">
        <h3>Enrollment Checklist</h3>
        <span>{draft.rfidUid ? "✅" : "⭕"} RFID enrolled</span>

        <span>{draft.fingerprintId ? "✅" : "⭕"} Fingerprint enrolled</span>

        <span>{draft.faceImageUrl ? "✅" : "⭕"} Face dataset captured</span>
      </div>

      <button
        className="primary-btn"
        type="button"
        disabled={busy || !canRegister}
        onClick={saveUser}
      >
        <Save size={16} /> Register User
      </button>
    </Card>
  );
}

function Progress({ label, value, max }: { label: string; value: number; max: number }) {
  return <div className="progress-block"><span>{label} {value}/{max}</span><div className="progress"><i style={{ width: `${(value / max) * 100}%` }} /></div></div>;
}

function UsersTab({
  users,
  search,
  roleFilter,
  setSearch,
  setRoleFilter,
  onEdit,
  onDelete
}: {
  users: CampusUser[];
  search: string;
  roleFilter: 'all' | UserRole;
  setSearch: (value: string) => void;
  setRoleFilter: (value: 'all' | UserRole) => void;
  onEdit: (user: CampusUser) => void;
  onDelete: (user: CampusUser) => void;
}) {
  return (
    <Card>
      <h3>Registered Users</h3>
      <p className="muted">
        Users who have completed full registration - {users.length} users
      </p>

      <div className="toolbar">
        <label>
          <Search size={15} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users"
          />
        </label>

        <select
          value={roleFilter}
          onChange={(e) =>
            setRoleFilter(e.target.value as "all" | UserRole)
          }
        >
          <option value="all">All Roles</option>
          <option value="student">Students</option>
          <option value="teacher">Teachers</option>
        </select>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Name</th>
              <th>Role</th>
              <th>RFID UID</th>
              <th>Fingerprint ID</th>
              <th>Face Dataset</th>
              <th>Registration Date</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user) => (
              <tr key={user.id}>

                <td>{user.student_id}</td>

                <td>{user.name}</td>

                <td>
                  <Badge
                    tone={
                      user.role === "student" ? "blue" : "muted"
                    }
                  >
                    {user.role}
                  </Badge>
                </td>

                <td>
                  <Badge tone="blue">
                    {user.rfid_uid ?? "Not Set"}
                  </Badge>
                </td>

                <td>
                  <Badge tone="purple">
                    {user.fingerprint_id ?? "Not Set"}
                  </Badge>
                </td>

                <td>
                  <Badge tone="green">
                    {user.face_image_url
                      ? "Registered"
                      : "Not Registered"}
                  </Badge>
                </td>

                <td>{formatDate(user.created_at)}</td>

                <td>
                  <div className="action-row">
                    <button
                      type="button"
                      onClick={() => onEdit(user)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="danger"
                      onClick={() => onDelete(user)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
} 