import { useEffect, useState } from 'react';
import React from "react";
import { api } from '../services/api';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({
    employee_no: '',
    first_name: '',
    last_name: '',
    department_name: 'General',
    position: ''
  });
  const [message, setMessage] = useState('');

  async function load() {
    const res = await api.get('/employees');
    setEmployees(res.data.employees);
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e) {
    e.preventDefault();
    setMessage('');
    try {
      await api.post('/employees', form);
      setForm({ employee_no: '', first_name: '', last_name: '', department_name: 'General', position: '' });
      setMessage('Employee added successfully.');
      load();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to add employee');
    }
  }

  async function remove(id) {
    if (!confirm('Delete this employee?')) return;
    await api.delete(`/employees/${id}`);
    load();
  }

  return (
    <div>
      <h1 className="text-3xl font-black mb-6">Employees</h1>

      <form onSubmit={submit} className="card p-6 mb-6 grid md:grid-cols-3 gap-4">
        <input className="input" placeholder="Employee No" value={form.employee_no} onChange={(e) => setForm({ ...form, employee_no: e.target.value })} />
        <input className="input" placeholder="First Name" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
        <input className="input" placeholder="Last Name" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
        <input className="input" placeholder="Department" value={form.department_name} onChange={(e) => setForm({ ...form, department_name: e.target.value })} />
        <input className="input" placeholder="Position" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
        <button className="btn-primary">Add Employee</button>
        {message && <p className="md:col-span-3 text-sm text-slate-600">{message}</p>}
      </form>

      <div className="card p-6 overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="py-3">No</th>
              <th>Name</th>
              <th>Department</th>
              <th>Position</th>
              <th>Face</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr key={e.id} className="border-b">
                <td className="py-3">{e.employee_no}</td>
                <td>{e.first_name} {e.last_name}</td>
                <td>{e.department_name}</td>
                <td>{e.position}</td>
                <td>{e.has_face ? 'Registered' : 'Not Registered'}</td>
                <td><button onClick={() => remove(e.id)} className="text-red-600 font-semibold">Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
