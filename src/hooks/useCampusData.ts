import { useCallback, useEffect, useState } from 'react';
import { computeDashboard } from '../services/campusRepository';
import { supabase } from '../services/supabase';
import type { AccessLog, CampusUser, DashboardStats, EmergencyUsage } from '../types/domain';

interface CampusDataState {
  stats: DashboardStats;
  logs: AccessLog[];
  users: CampusUser[];
  emergency: EmergencyUsage[];
  loading: boolean;
  error: string | null;
}

const emptyStats: DashboardStats = {
  totalStudents: 0,
  totalTeachers: 0,
  entriesToday: 0,
  exitsToday: 0,
  emergencyUsesToday: 0,
  peopleInside: 0,
  totalAttendanceToday: 0,
  successRate: 0,
};

export function useCampusData(): CampusDataState & { refresh: () => Promise<void> } {
  const [state, setState] = useState<CampusDataState>({
    stats: emptyStats,
    logs: [],
    users: [],
    emergency: [],
    loading: true,
    error: null,
  });

  const refresh = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: null }));
    try {
      const data = await computeDashboard();

console.log("computeDashboard returned:", data);
console.log("Emergency array:", data.emergency);

      setState({ ...data, loading: false, error: null });
    } catch (error) {
      setState((current) => ({ ...current, loading: false, error: error instanceof Error ? error.message : 'Unable to load data.' }));
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!supabase) return undefined;
    const client = supabase;
    const channel = client
      .channel('campus-live-data')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, () => void refresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'access_logs' }, () => void refresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'emergency_usage' }, () => void refresh())
      .subscribe();
    return () => {
      void client.removeChannel(channel);
    };
  }, [refresh]);

  return { ...state, refresh };
}
