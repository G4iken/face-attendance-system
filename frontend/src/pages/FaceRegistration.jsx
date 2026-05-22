import { useEffect, useState } from 'react';
import { api } from '../services/api';
import CameraBox from '../components/CameraBox';
import React from "react";

export default function FaceRegistration() {
  const [employees, setEmployees] = useState([]);
  const [employeeId, setEmployeeId] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/employees').then((res) => {
      setEmployees(res.data.employees);
      if (res.data.employees[0]) setEmployeeId(String(res.data.employees[0].id));
    });
  }, []);

  async function registerFace(descriptor) {
    if (!employeeId) {
      setMessage('Please select an employee.');
      return;
    }

    const res = await api.post('/face/register', {
      employee_id: Number(employeeId),
      descriptor
    });

    setMessage(res.data.message);
  }

  return (
    <div>
      <h1 className="text-3xl font-black mb-2">Face Registration</h1>
      <p className="text-slate-500 mb-6">Register or update employee face profile.</p>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <label className="block mb-4">
            <span className="font-semibold">Select Employee</span>
            <select className="input mt-2" value={employeeId} onChange={(e) => setEmployeeId(e.target.value)}>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.employee_no} - {e.first_name} {e.last_name}
                </option>
              ))}
            </select>
          </label>

          {message && <div className="rounded-xl bg-green-50 text-green-700 p-3">{message}</div>}
        </div>

        <div className="card p-6">
          <CameraBox onDescriptor={registerFace} buttonText="Register Face" />
        </div>
      </div>
    </div>
  );
}
