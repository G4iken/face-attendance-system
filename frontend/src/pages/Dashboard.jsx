import { useEffect, useState } from 'react';
import { api } from '../services/api';
import React from "react";

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/dashboard/stats').then((res) => setStats(res.data));
  }, []);

  if (!stats) return <p>Loading...</p>;

  const cards = [
    ['Total Employees', stats.totalEmployees],
    ['Present Today', stats.presentToday],
    ['Absent Today', stats.absentToday],
    ['Late Today', stats.lateToday],
    ['Missing Time Out', stats.missingTimeout]
  ];

  return (
    <div>
      <h1 className="text-3xl font-black mb-2">Dashboard</h1>
      <p className="text-slate-500 mb-6">Attendance overview for {stats.date}</p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {cards.map(([label, value]) => (
          <div key={label} className="card p-5">
            <p className="text-slate-500 text-sm">{label}</p>
            <h2 className="text-3xl font-black">{value}</h2>
          </div>
        ))}
      </div>

      <div className="card p-6">
        <h2 className="text-xl font-black mb-4">Recent Logs</h2>
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="py-3">Employee</th>
                <th>Date</th>
                <th>Time In</th>
                <th>Time Out</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recent.map((r) => (
                <tr key={r.id} className="border-b">
                  <td className="py-3">{r.first_name} {r.last_name}</td>
                  <td>{r.attendance_date}</td>
                  <td>{r.time_in || '-'}</td>
                  <td>{r.time_out || '-'}</td>
                  <td>{r.status}</td>
                </tr>
              ))}
              {!stats.recent.length && (
                <tr>
                  <td className="py-4 text-slate-500" colSpan="5">No records yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
