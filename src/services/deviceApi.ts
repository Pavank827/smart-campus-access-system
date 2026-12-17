import { env } from './config';
import type { HardwareReading, RecognitionResult } from '../types/domain';

interface ApiEnvelope<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${env.piApiBaseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  });
  if (!response.ok) {
    throw new Error(`Raspberry Pi API error ${response.status}: ${response.statusText}`);
  }
  const body = (await response.json()) as ApiEnvelope<T> | T;
  if (typeof body === 'object' && body !== null && 'ok' in body) {
    const envelope = body as ApiEnvelope<T>;
    if (!envelope.ok || envelope.data === undefined) throw new Error(envelope.error ?? 'Device API returned an error.');
    return envelope.data;
  }
  return body as T;
}

export const deviceApi = {
  streamUrl(): string {
    return `${env.piApiBaseUrl}${env.cameraStreamPath}`;
  },
  async health(): Promise<boolean> {
    const data = await requestJson<{ status: string }>('/health');
    return data.status.toLowerCase() === 'ok' || data.status.toLowerCase() === 'connected';
  },
  async rfidStatus(): Promise<boolean> {
    const data = await requestJson<{ connected: boolean }>('/rfid/status');
    return data.connected;
  },
  async fingerprintStatus(): Promise<boolean> {
    const data = await requestJson<{ connected: boolean }>('/fingerprint/status');
    return data.connected;
  },
  async cameraStatus(): Promise<boolean> {
    const data = await requestJson<{ connected: boolean }>('/camera/status');
    return data.connected;
  },
  async readRfid(): Promise<HardwareReading> {
  const data = await requestJson<{ success: boolean; rfid_uid: string }>('/rfid/read', {
    method: 'GET',
  });

  return {
    value: data.rfid_uid,
    source: 'MFRC522',
    receivedAt: new Date().toISOString(),
  };
},
async enrollFingerprint(studentId: string): Promise<HardwareReading> {
  const data = await requestJson<{ success: boolean; fingerprint_id: number }>(
    '/fingerprint/enroll',
    {
      method: 'POST',
      body: JSON.stringify({
        student_id: studentId,
      }),
    }
  );

  return {
    value: String(data.fingerprint_id),
    source: 'R307',
    receivedAt: new Date().toISOString(),
  };
},
  async captureFaceDataset(studentId: string) {
  return requestJson<{
    success: boolean;
    message: string;
    face_image_url: string;
    count: number;
    images: string[];
  }>('/face-dataset/capture', {
    method: 'POST',
    body: JSON.stringify({
      user_id: studentId,
    }),
  });
},

async registerUser(payload: any) {
  return requestJson('/users/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
},

  async recognitionResult(): Promise<RecognitionResult> {
    return requestJson<RecognitionResult>('/face/recognize');
  },
  async trainFaceDataset(campusId: string): Promise<{ status: string; message: string }> {
    return requestJson<{ status: string; message: string }>('/face/train', {
      method: 'POST',
      body: JSON.stringify({ campusId }),
    });
  },
};
