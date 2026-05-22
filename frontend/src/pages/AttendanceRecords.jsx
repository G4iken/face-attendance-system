import { useEffect, useState } from 'react';
import { api } from '../services/api';
import React from "react";

export default function AttendanceRecords() {
  const [records, setRecords] = useState([]);
  const [date, setDate] = useState('');

  async function load() {
    const res = await api.get('/attendance', { params: { date: date || undefined } });
    setRecords(res.data.records);
  }

  useEffect(() => {
    load();
  }, []);

  function exportCsv() {
    window.open(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/attendance/export`, '_blank');
  }

  return (
    <div>
      <h1 className="text-3xl font-black mb-6">Attendance Records</h1>

      <div className="card p-6 mb-6 flex flex-col md:flex-row gap-3">
        <input className="input md:max-w-xs" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <button className="btn-primary" onClick={load}>Filter</button>
        <button className="btn-light" onClick={() => { setDate(''); setTimeout(load, 0); }}>Clear</button>
        <button className="btn-light" onClick={exportCsv}>Export CSV</button>
      </div>

      <div className="card p-6 overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="py-3">Date</th>
              <th>Employee</th>
              <th>Department</th>
              <th>Time In</th>
              <th>Time Out</th>
              <th>Hours</th>
              <th>Status</th>
              <th>Late</th>
              <th>Undertime</th>
              <th>Overtime</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id} className="border-b">
                <td className="py-3">{r.attendance_date}</td>
                <td>{r.first_name} {r.last_name}</td>
                <td>{r.department_name}</td>
                <td>{r.time_in || '-'}</td>
                <td>{r.time_out || '-'}</td>
                <td>{r.total_hours}</td>
                <td>{r.status}</td>
                <td>{r.late ? 'Yes' : 'No'}</td>
                <td>{r.undertime ? 'Yes' : 'No'}</td>
                <td>{r.overtime ? 'Yes' : 'No'}</td>
              </tr>
            ))}

            {!records.length && (
              <tr>
                <td className="py-4 text-slate-500" colSpan="10">No records found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
