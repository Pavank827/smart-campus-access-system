import type { AccessLog, AccessStatus, AccessType, AuthMethod, CampusUser } from '../types/domain';
import { isoDateOnly, startOfWeek } from './date';

export const duplicateEntryMessage = 'You have already entered. Please exit before re-enter-entering.';

export function requiredMethodsFor(
  user: CampusUser,
  accessType: AccessType,
  status: AccessStatus,
): number {
  // Exit -> RFID only
  if (accessType === 'exit') return 1;

  // Teacher/Admin -> Any one method
  if (user.role === 'teacher' || user.role === 'admin') return 1;

  // Student Emergency -> Any two methods
  if (status === 'emergency') return 2;

  // Student Normal -> All three methods
  return 3;
}

export function validateMethods(
  user: CampusUser,
  accessType: AccessType,
  status: AccessStatus,
  methods: AuthMethod[],
): string | null {

  // Exit -> RFID only
  if (accessType === 'exit') {
    return methods.length === 1 && methods.includes('rfid')
      ? null
      : 'Exit requires RFID only.';
  }

  // No duplicate methods
  if (new Set(methods).size !== methods.length) {
    return 'Authentication methods must be unique.';
  }

  // Student Normal -> RFID + Fingerprint + Face
  if (user.role === 'student' && status === 'success') {
    return methods.includes('rfid') &&
      methods.includes('fingerprint') &&
      methods.includes('face')
      ? null
      : 'Student normal entry requires RFID, Fingerprint and Face.';
  }

  // Student Emergency -> Any two methods
  if (user.role === 'student' && status === 'emergency') {

    if (methods.length !== 2) {
      return 'Student emergency entry requires exactly two methods.';
    }

    const allowed: AuthMethod[] = ['rfid', 'fingerprint', 'face'];

    return methods.every(method => allowed.includes(method))
      ? null
      : 'Emergency entry allows any two of RFID, Fingerprint or Face.';
  }

  // Teacher/Admin -> Any one method
  if (user.role === 'teacher' || user.role === 'admin') {
    return methods.length === 1
      ? null
      : 'Teacher/Admin entry requires exactly one authentication method.';
  }

  return null;
}

export function isInsideCampus(logs: AccessLog[]): boolean {
  if (!logs.length) return false;

  const latest = logs
    .filter(log => log.status?.toLowerCase() !== "failed")
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
    )[0];

  if (!latest) return false;

  return latest.entry_exit?.toLowerCase() === "entry";
}