export const env = {
  // Supabase
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,

  // Raspberry Pi API
  piApiBaseUrl: import.meta.env.VITE_PI_API_BASE_URL,

  // Camera
  cameraStreamPath: import.meta.env.VITE_CAMERA_STREAM_PATH || "/video",
  cameraCapturePath: import.meta.env.VITE_CAMERA_CAPTURE_PATH || "/video/capture",
};

export const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);
