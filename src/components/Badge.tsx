interface BadgeProps {
  children: string;
  tone?: 'blue' | 'green' | 'red' | 'purple' | 'muted';
}

export function Badge({ children, tone = 'blue' }: BadgeProps) {
  return <span className={`badge ${tone}`}>{children}</span>;
}
