interface LoadingErrorProps {
  loading: boolean;
  error: string | null;
}

export function LoadingError({ loading, error }: LoadingErrorProps) {
  if (loading) return <div className="notice">Loading live campus data...</div>;
  if (error) return <div className="notice error">{error}</div>;
  return null;
}
