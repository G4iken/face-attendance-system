import React from "react";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError('');

    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  }

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <div className="bg-slate-950 text-white p-10 flex flex-col justify-center">
        <h1 className="text-5xl font-black mb-4">Face Recognition Attendance</h1>
        <p className="text-slate-300 text-lg">
          Secure Time In and Time Out using real-time face recognition.
        </p>
      </div>

      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="card w-full max-w-md p-8">
          <h2 className="text-2xl font-black mb-1">Admin Login</h2>
          <p className="text-slate-500 mb-6">Use your administrator account.</p>

          {error && <div className="mb-4 rounded-xl bg-red-50 text-red-700 p-3">{error}</div>}

          <label className="block mb-4">
            <span className="text-sm font-semibold">Email</span>
            <input className="input mt-1" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>

          <label className="block mb-6">
            <span className="text-sm font-semibold">Password</span>
            <input className="input mt-1" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>

          <button className="btn-primary w-full">Login</button>
        </form>
      </div>
    </div>
  );
}
