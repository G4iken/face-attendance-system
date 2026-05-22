import { useState } from 'react';
import React from "react";
import { api } from '../services/api';
import CameraBox from '../components/CameraBox';

export default function AttendanceScanner() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function scan(descriptor) {
    setError('');
    setResult(null);

    try {
      const res = await api.post('/attendance/recognize', { descriptor });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Attendance scan failed');
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-black mb-2">Attendance Scanner</h1>
      <p className="text-slate-500 mb-6">Scan face to automatically Time In or Time Out.</p>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <CameraBox onDescriptor={scan} buttonText="Scan Attendance" />
        </div>

        <div className="card p-6">
          <h2 className="text-xl font-black mb-4">Result</h2>

          {error && <div className="rounded-xl bg-red-50 text-red-700 p-4">{error}</div>}

          {result && (
            <div className="space-y-3">
              <div className="rounded-xl bg-green-50 text-green-700 p-4 font-semibold">
                {result.message}
              </div>

              <div>
                <p className="text-slate-500 text-sm">Employee</p>
                <p className="text-2xl font-black">
                  {result.employee.first_name} {result.employee.last_name}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Info label="Action" value={result.action} />
                <Info label="Date" value={result.attendance.attendance_date} />
                <Info label="Time In" value={result.attendance.time_in || '-'} />
                <Info label="Time Out" value={result.attendance.time_out || '-'} />
                <Info label="Total Hours" value={result.attendance.total_hours || 0} />
                <Info label="Status" value={result.attendance.status} />
              </div>
            </div>
          )}

          {!result && !error && <p className="text-slate-500">No scan yet.</p>}
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-xl bg-slate-100 p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="font-black">{value}</p>
    </div>
  );
}
