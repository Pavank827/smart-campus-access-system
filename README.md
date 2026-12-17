# Smart Campus Access System

React 19 + Vite + TypeScript campus access system using Supabase, Raspberry Pi 4, Raspberry Pi Camera, Arduino UNO, MFRC522 RFID, and R307 fingerprint sensor.

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`.
3. Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_PI_API_BASE_URL`.
4. Run `sql/supabase-schema.sql` in the Supabase SQL editor.
5. Start the Raspberry Pi API.
6. Run `npm run dev`.

## Raspberry Pi API Contract

The frontend uses these endpoints:

- `GET /health` returns `{ "ok": true, "data": { "status": "connected" } }`
- `GET /rfid/status` returns `{ "ok": true, "data": { "connected": true } }`
- `POST /rfid/read` returns `{ "ok": true, "data": { "uid": "YOUR_CAMPUS_ID", "source": "MFRC522" } }`
- `GET /fingerprint/status` returns `{ "ok": true, "data": { "connected": true } }`
- `POST /fingerprint/read` returns `{ "ok": true, "data": { "fingerprintId": "20", "source": "R307" } }`
- `GET /camera/status` returns `{ "ok": true, "data": { "connected": true } }`
- `GET /video` streams MJPEG from Raspberry Pi Camera
- `POST /video/capture?index=1` returns an image blob
- `POST /face/train` accepts `{ "campusId": "YOUR_CAMPUS_ID" }`
- `GET /face/recognize` returns `{ "campusId": "YOUR_CAMPUS_ID", "name": "Pavan", "confidence": 92.5, "matched": true, "message": "Face matched" }`

## Access Rules

- Student entry requires RFID, fingerprint, and face recognition.
- Teacher and admin entry require any one authentication method.
- Exit requires RFID only.
- Student emergency entry allows any two methods, maximum five per week.
- Teacher and admin emergency access is unlimited with one method.
- Duplicate entry is blocked when the latest successful user log is entry and no exit exists after it.

## Supabase

The schema creates:

- `users`
- `access_logs`
- `emergency_usage`
- Storage bucket `face-datasets`

Face images are uploaded to `face-datasets/{student_id}/`.
