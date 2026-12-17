export type UserRole = 'student' | 'teacher' | 'admin';
export type AccessType = 'entry' | 'exit';
export type AccessStatus = 'success' | 'emergency' | 'failed';
export type AuthMethod =
  | 'rfid'
  | 'fingerprint'
  | 'face'
  | 'STUDENT_NORMAL'
  | 'RFID_EXIT'
  | 'TEACHER_FACE'
  | 'TEACHER_FINGER'
  | 'EMG_RFID_FACE'
  | 'EMG_RFID_FINGER'
  | 'EMG_FINGER_FACE';
export type ConnectionState = 'connected' | 'disconnected' | 'checking';

export interface CampusUser {
  id: string;
  student_id: string;
  name: string;
  role: UserRole;
  rfid_uid: string | null;
  fingerprint_id: string | null;
  face_id: string | null;
  active_status: string;
  face_image_url: string | null;
  face_registered: boolean;
  created_at: string;
}

export interface CampusUserInsert {
  student_id: string;
  name: string;
  role: UserRole;
  rfid_uid: string | null;
  fingerprint_id: string | null;
  face_id: string | null;
  active_status: string;
  face_image_url: string | null;
  face_registered: boolean;
}

export interface CampusUserUpdate {
  student_id?: string;
  name?: string;
  role?: UserRole;
  rfid_uid?: string | null;
  fingerprint_id?: string | null;
  face_id?: string | null;
  active_status?: string;
  face_image_url?: string | null;
  face_registered?: boolean;
}

export interface AccessLog {
  id: string;
  student_id: string;
  name: string;
  role: UserRole;
  entry_exit: AccessType;
  status: AccessStatus;
  authentication_methods: AuthMethod[];
  source: string;
  created_at: string;
}

export interface AccessLogInsert {
  student_id: string;
  name: string;
  role: UserRole;
  entry_exit: AccessType;
  status: AccessStatus;
  authentication_methods: AuthMethod[];
  source: string;
}

export interface EmergencyUsage {
  id: string;
  student_id: string;
  student_name: string;
  usage_count: number;
  limit: number;
  week_start_date: string;
  last_updated: string;
}

export interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  entriesToday: number;
  exitsToday: number;
  emergencyUsesToday: number;
  peopleInside: number;
  totalAttendanceToday: number;
  successRate: number;
}

export interface HardwareReading {
  value: string;
  source: string;
  receivedAt: string;
}

export interface RecognitionResult {
  campusId: string | null;
  name: string | null;
  confidence: number | null;
  matched: boolean;
  message: string;
}

export interface StatusCheck {
  raspberryPi: ConnectionState;
  rfid: ConnectionState;
  fingerprint: ConnectionState;
  camera: ConnectionState;
  supabase: ConnectionState;
}

export interface RegistrationDraft {
  campusId: string;
  fullName: string;
  role: UserRole;
  rfidUid: string;
  fingerprintId: string;
  faceImageUrl: string;
}

export interface AnalyticsSeries {
  label: string;
  value: number;
}