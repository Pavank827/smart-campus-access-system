import {
  currentWeekKey,
  isoDateOnly,
  startOfToday,
  startOfWeek,
} from "../utils/date";

import { requireSupabase, supabase } from './supabase';
import type {
  AccessLog,
  AccessLogInsert,
  AccessStatus,
  AccessType,
  AnalyticsSeries,
  AuthMethod,
  CampusUser,
  CampusUserInsert,
  CampusUserUpdate,
  DashboardStats,
  EmergencyUsage,
} from '../types/domain';

import {
  duplicateEntryMessage,
  isInsideCampus,
  validateMethods,
} from '../utils/rules';

export async function listUsers(): Promise<CampusUser[]> {
  const client = requireSupabase();

  const { data, error } = await client
    .from('users')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data ?? []) as CampusUser[];
}

export async function createUser(input: CampusUserInsert): Promise<CampusUser> {
  const client = requireSupabase();

  const { data, error } = await client
    .from('users')
    .insert(input)
    .select('*')
    .single();

  if (error) throw error;

  return data as CampusUser;
}

export async function updateUser(
  id: string,
  input: CampusUserUpdate,
): Promise<CampusUser> {

  const client = requireSupabase();

  const { data, error } = await client
    .from('users')
    .update(input)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;

  return data as CampusUser;
}

export async function deleteUser(id: string): Promise<void> {
  const client = requireSupabase();

  const { error } = await client
    .from('users')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

export async function listLogs(limit = 100): Promise<AccessLog[]> {
  const client = requireSupabase();

  const { data, error } = await client
    .from('access_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;

  return (data ?? []) as AccessLog[];
}

export async function logsForUser(studentId: string): Promise<AccessLog[]> {

  const client = requireSupabase();

  const { data, error } = await client
    .from('access_logs')
    .select('*')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data ?? []) as AccessLog[];
}

export async function findUserByCredential(
  method: AuthMethod,
  value: string,
): Promise<CampusUser | null> {

  const client = requireSupabase();

  const column =
    method === 'rfid'
      ? 'rfid_uid'
      : method === 'fingerprint'
      ? 'fingerprint_id'
      : 'student_id';

  const { data, error } = await client
    .from('users')
    .select('*')
    .eq(column, value)
    .maybeSingle();

  if (error) throw error;

  return data as CampusUser | null;
}

export async function getEmergencyUsage(
  studentId: string,
  weekStart = currentWeekKey(),
): Promise<EmergencyUsage | null> {

  const client = requireSupabase();

  const { data, error } = await client
    .from('emergency_usage')
    .select('*')
    .eq('student_id', studentId)
    .eq('week_start_date', weekStart)
    .maybeSingle();

  if (error) throw error;

  return data as EmergencyUsage | null;
}

export async function remainingEmergencyCount(
  user: CampusUser,
): Promise<number | null> {

  if (user.role !== 'student') return null;

  const usage = await getEmergencyUsage(user.student_id);

  return Math.max(
    (usage?.limit ?? 5) -
      (usage?.usage_count ?? 0),
    0,
  );
}

async function incrementEmergencyUsage(
  user: CampusUser,
): Promise<void> {

  if (user.role !== 'student') return;

  const client = requireSupabase();

  const weekStart = currentWeekKey();

  const usage = await getEmergencyUsage(
    user.student_id,
    weekStart,
  );

  if (!usage) {

    const { error } = await client
      .from('emergency_usage')
      .insert({
        student_id: user.student_id,
        student_name: user.name,
        week_start_date: weekStart,
        usage_count: 1,
        limit: 5,
      });

    if (error) throw error;

    return;
  }

  const { error } = await client
    .from('emergency_usage')
    .update({
      usage_count: usage.usage_count + 1,
    })
    .eq('id', usage.id);

  if (error) throw error;
}

export async function createAccessLogForUser(
  user: CampusUser,
  accessType: AccessType,
  status: AccessStatus,
  methods: AuthMethod[],
  deviceSource: string,
): Promise<AccessLog> {

  const client = requireSupabase();

  const methodError = validateMethods(
    user,
    accessType,
    status,
    methods,
  );

  if (methodError) throw new Error(methodError);

  const priorLogs = await logsForUser(
    user.student_id,
  );
console.log("Previous logs:", priorLogs);
console.log("Latest log:", priorLogs[0]);
console.log("Inside campus:", isInsideCampus(priorLogs));
  if (
    accessType === 'entry' &&
    status !== 'failed' &&
    isInsideCampus(priorLogs)
  ) {
    throw new Error(duplicateEntryMessage);
  }

  if (
    accessType === 'exit' &&
    !isInsideCampus(priorLogs)
) {
    throw new Error("You are already outside. Please enter before exiting.");
}

  if (
    status === 'emergency' &&
    user.role === 'student'
  ) {
    const remaining =
      await remainingEmergencyCount(user);

    if (
      remaining !== null &&
      remaining <= 0
    ) {
      throw new Error(
        'Weekly emergency entry limit reached.',
      );
    }

    await incrementEmergencyUsage(user);
  }

  if (accessType === 'entry') {
  const { data: lastLog } = await client
    .from('access_logs')
    .select('entry_exit')
    .eq('student_id', user.student_id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (lastLog && lastLog.entry_exit === 'entry') {
    throw new Error('You have already entered. Please exit before re-entering.');
  }
}

  const insert: AccessLogInsert = {
    student_id: user.student_id,
    name: user.name,
    role: user.role,
    entry_exit: accessType,
    status,
    authentication_methods: methods,
    source: deviceSource,
  };

  const { data, error } = await client
    .from('access_logs')
    .insert(insert)
    .select('*')
    .single();

  if (error) throw error;

  return data as AccessLog;
}

export async function createManualLog(input: {
  campusId: string;
  fullName: string;
  role: CampusUser['role'];
  accessType: AccessType;
  status: AccessStatus;
  methods: AuthMethod[];
}): Promise<AccessLog> {

  const client = requireSupabase();

  const user = await client
    .from('users')
    .select('*')
    .eq('student_id', input.campusId)
    .maybeSingle();

  if (user.error) throw user.error;

  if (user.data) {
    return createAccessLogForUser(
      user.data as CampusUser,
      input.accessType,
      input.status,
      input.methods,
      'admin',
    );
  }

  const { data, error } = await client
    .from('access_logs')
    .insert({
      student_id: input.campusId,
      name: input.fullName,
      role: input.role,
      entry_exit: input.accessType,
      status: input.status,
      authentication_methods: input.methods,
      source: 'admin',
    })
    .select('*')
    .single();

  if (error) throw error;

  return data as AccessLog;
}
export async function uploadFaceDataset(
  campusId: string,
  images: Blob[],
  onProgress: (done: number) => void,
): Promise<{ path: string; thumbnailUrl: string }> {

  const client = requireSupabase();

  let thumbnailUrl = '';

  for (let index = 0; index < images.length; index++) {

   const path = `${campusId}/${index + 1}.jpg`;

    const { error } = await client.storage
      .from('face-datasets')
      .upload(path, images[index], {
        contentType: images[index].type || 'image/jpeg',
        upsert: true,
      });

    if (error) throw error;

    if (index === 0) {
      const { data } = client.storage
        .from('face-datasets')
        .getPublicUrl(path);

      thumbnailUrl = data.publicUrl;
    }

    onProgress(index + 1);
  }

  return {
    path: `face-datasets/${campusId}/`,
    thumbnailUrl,
  };
}

export async function computeDashboard(): Promise<{
  stats: DashboardStats;
  logs: AccessLog[];
  users: CampusUser[];
  emergency: EmergencyUsage[];
}> {

  const [users, logs] = await Promise.all([
    listUsers(),
    listLogs(250),
  ]);

  const today = startOfToday().toISOString();

  const todayLogs = logs.filter(
    (log) => log.created_at >= today,
  );

  const successLogs = todayLogs.filter(
  (log) => log.status.toLowerCase() !== 'failed',
);

const entriesToday = successLogs.filter(
  (log) => log.entry_exit.toLowerCase() === 'entry',
).length;

const exitsToday = successLogs.filter(
  (log) => log.entry_exit.toLowerCase() === 'exit',
).length;

  const peopleInside = users.filter((user) =>
    isInsideCampus(
      logs.filter(
        (log) => log.student_id === user.student_id,
      ),
    ),
  ).length;

  const client = requireSupabase();

  const { data: emergency, error } =
    await client
      .from('emergency_usage')
      .select('*')
      
  if (error) throw error;

  const stats: DashboardStats = {
    totalStudents: users.filter(
      (u) => u.role === 'student',
    ).length,

    totalTeachers: users.filter(
      (u) => u.role === 'teacher',
    ).length,

    entriesToday,
    exitsToday,

emergencyUsesToday: emergency?.length ?? 0,

    peopleInside,

    totalAttendanceToday: todayLogs.length,

    successRate:
      todayLogs.length === 0
        ? 0
        : Math.round(
            (successLogs.length /
              todayLogs.length) *
              100,
          ),
  };

  return {
    stats,
    logs,
    users,
    emergency:
      (emergency ?? []) as EmergencyUsage[],
  };
}

export function seriesByDay(
  logs: AccessLog[],
  days: number,
): AnalyticsSeries[] {

  return Array.from({ length: days }).map(
    (_, offset) => {

      const date = new Date();

      date.setDate(
        date.getDate() -
          (days - 1 - offset),
      );

      const key = isoDateOnly(date);

      return {
        label: date.toLocaleDateString(
          'en-IN',
          {
            day: '2-digit',
            month: 'short',
          },
        ),
        value: logs.filter(
          (log) =>
            log.entry_exit === 'entry' &&
            isoDateOnly(
              new Date(log.created_at),
            ) === key,
        ).length,
      };
    },
  );
}

export function seriesByWeek(
  logs: AccessLog[],
): AnalyticsSeries[] {

  return Array.from({ length: 6 }).map(
    (_, offset) => {

      const start = startOfWeek();

      start.setDate(
        start.getDate() -
          (5 - offset) * 7,
      );

      const end = new Date(start);

      end.setDate(start.getDate() + 7);

      return {
        label: `W${offset + 1}`,
        value: logs.filter(
          (log) =>
            log.entry_exit === 'entry' &&
            new Date(log.created_at) >= start &&
            new Date(log.created_at) < end,
        ).length,
      };
    },
  );
}

export function countSeries(
  logs: AccessLog[],
  field: 'status' | 'entry_exit',
): AnalyticsSeries[] {

  const counts = new Map<
    string,
    number
  >();

  logs.forEach((log) => {
    counts.set(
      log[field],
      (counts.get(log[field]) ?? 0) + 1,
    );
  });

  if (field === "entry_exit") {
  return [
    {
      label: "Entry",
      value:
        (counts.get("ENTRY") ?? 0) +
        (counts.get("entry") ?? 0),
    },
    {
      label: "Exit",
      value:
        (counts.get("EXIT") ?? 0) +
        (counts.get("exit") ?? 0),
    },
  ];
}

return Array.from(counts.entries()).map(([label, value]) => ({
  label,
  value,
}));

}

export function methodUsageSeries(
  logs: AccessLog[],
): AnalyticsSeries[] {

  const counts = new Map<
    AuthMethod,
    number
  >([
    ['rfid', 0],
    ['fingerprint', 0],
    ['face', 0],
  ]);

  logs.forEach((log) =>
    log.authentication_methods.forEach(
      (method) =>
        counts.set(
          method,
          (counts.get(method) ?? 0) + 1,
        ),
    ),
  );

  return Array.from(
    counts.entries(),
  ).map(([label, value]) => ({
    label,
    value,
  }));
}

export async function testSupabaseConnection(): Promise<boolean> {

  if (!supabase) return false;

  const { error } = await supabase
    .from('access_logs')
    .select('id')
    .limit(1);

  return !error;
}
export function peopleInside(
  logs: AccessLog[],
  users: CampusUser[]
): AnalyticsSeries[] {

  const latest = new Map<string, string>();

 logs
  .sort(
    (a, b) =>
      new Date(a.created_at).getTime() -
      new Date(b.created_at).getTime()
  )
  .forEach((log) => {
    latest.set(log.student_id, log.entry_exit.toUpperCase());
  });

  let inside = 0;
let outside = 0;

latest.forEach((status) => {
  if (status === "ENTRY") {
    inside++;
  } else if (status === "EXIT") {
    outside++;
  }
});

  return [
    {
      label: "Inside Campus",
      value: inside,
    },
    {
      label: "Outside Campus",
      value: outside,
    },
  ];
}