import React from "react";
import AttendanceKiosk from "./pages/AttendanceKiosk";
import { Navigate, Route, Routes } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import FaceRegistration from "./pages/FaceRegistration";
import AttendanceRecords from "./pages/AttendanceRecords";
import Layout from "./components/Layout";

function Protected({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      {/* Admin login */}
      <Route path="/login" element={<Login />} />

      {/* Public kiosk scanner - no admin sidebar */}
      <Route path="/kiosk" element={<AttendanceKiosk />} />

      {/* Admin protected pages */}
      <Route
        path="/admin"
        element={
          <Protected>
            <Layout />
          </Protected>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="employees" element={<Employees />} />
        <Route path="face-registration" element={<FaceRegistration />} />
        <Route path="records" element={<AttendanceRecords />} />
      </Route>

      {/* Redirects */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}