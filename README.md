# Face Recognition Attendance System

A ready-to-run full-stack Face Recognition Time In / Time Out Attendance System.

## What is included

- React + Vite frontend
- Tailwind CSS UI
- Node.js + Express backend
- SQLite database for easy local setup
- JWT admin authentication
- Employee management
- Face registration
- Face recognition attendance scanner
- Automatic Time In / Time Out logic
- Late, undertime, overtime, and total hours calculation
- Attendance table
- CSV export
- Dashboard stats
- Default admin account
- Windows and Mac/Linux run scripts
- Automatic face-api.js model loading

## Important Requirement

You only need Node.js LTS installed on your computer.

Download Node.js LTS here:
https://nodejs.org/

## Fastest Way to Run on Windows

Double-click:

```txt
RUN-WINDOWS.bat
```

It will:

1. Install backend dependencies
2. Install frontend dependencies
3. Download face recognition models for local/offline use
4. Start the backend
5. Start the frontend

Then open:

```txt
http://localhost:5173
```

## Fastest Way to Run on Mac/Linux

```bash
chmod +x RUN-MAC-LINUX.sh
./RUN-MAC-LINUX.sh
```

Then open:

```txt
http://localhost:5173
```

## Default Admin Login

```txt
Email: admin@example.com
Password: admin123
```

## Manual Setup

### Backend

```bash
cd backend
npm install
npm run dev
```

Backend runs at:

```txt
http://localhost:5000
```

### Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run download-models
npm run dev
```

Frontend runs at:

```txt
http://localhost:5173
```

## Face Recognition Models

The project now has two ways to load models:

1. Local model files in `frontend/public/models`
2. Online CDN fallback if local files are missing

So you do not need to manually search and download the model files. Running `RUN-WINDOWS.bat`, `RUN-MAC-LINUX.sh`, or `npm run download-models` will download them automatically.

If the download fails, the app can still load the models from the online CDN while you have internet.

## Usage Flow

1. Login as admin.
2. Add an employee.
3. Go to Face Registration.
4. Select the employee.
5. Open the camera.
6. Register the employee face.
7. Go to Attendance Scanner.
8. Scan the face.
9. First scan records Time In.
10. Second scan records Time Out.
11. Attendance records can be viewed and exported.

## Attendance Rules

Default schedule:

```txt
Start: 08:00 AM
End: 05:00 PM
```

Rules:

- Late if Time In is after 08:00.
- Undertime if Time Out is before 17:00.
- Overtime if Time Out is after 17:00.
- Total hours is calculated from Time In and Time Out.
- One attendance record per employee per day.
- Duplicate Time In and duplicate Time Out are prevented.

## Project Structure

```txt
face-attendance-system/
  RUN-WINDOWS.bat
  RUN-MAC-LINUX.sh
  backend/
    .env
    .env.example
    package.json
    src/
      config/
      middleware/
      routes/
      utils/
  frontend/
    .env
    .env.example
    package.json
    scripts/
      download-models.js
    public/
      models/
    src/
      components/
      pages/
      services/
```

## Production Notes

This is functional for local/demo use. Before using it in a real company or school, improve these areas:

- Use PostgreSQL or MySQL instead of SQLite.
- Use HTTPS.
- Change the default admin password.
- Change `JWT_SECRET` in `backend/.env`.
- Add stronger liveness detection to reduce photo/video spoofing.
- Encrypt face descriptors at rest.
- Add consent notices for biometric data.
- Add audit logs.
- Add backup and restore.
- Add deployment configuration.

## Common Errors

### Camera not opening

Use Chrome or Edge and allow camera permission. Camera access may not work on normal HTTP except `localhost`.

### Face models failed to load

Run:

```bash
cd frontend
npm run download-models
```

Or connect to the internet because the app has an online CDN fallback.

### Backend not connecting

Make sure backend is running on:

```txt
http://localhost:5000
```

And frontend `.env` contains:

```txt
VITE_API_URL=http://localhost:5000/api
```
