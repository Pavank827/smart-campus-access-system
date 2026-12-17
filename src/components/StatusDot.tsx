import type { ConnectionState } from '../types/domain';

interface StatusDotProps {
  status: ConnectionState;
  label?: string;
}

export function StatusDot({ status, label }: StatusDotProps) {
  const text = label ?? (status === 'checking' ? 'Checking' : status === 'connected' ? 'Connected' : 'Disconnected');
  return <span className={`status-dot ${status}`}><i />{text}</span>;
}
