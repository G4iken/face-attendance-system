import React from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Camera,
  LayoutDashboard,
  LogOut,
  Users,
  ClipboardList,
} from "lucide-react";

const nav = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/employees", label: "Employees", icon: Users },
  { to: "/admin/face-registration", label: "Face Registration", icon: Camera },
  { to: "/admin/records", label: "Records", icon: ClipboardList },
];

export default function Layout() {
  const loc = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  function logout() {
    localStorage.clear();
    navigate("/login");
  }

  return (
    <div className="min-h-screen flex">
      <aside className="w-72 bg-slate-950 text-white p-6 hidden md:flex flex-col">
        <div className="mb-8">
          <h1 className="text-2xl font-black">FaceAttend</h1>
          <p className="text-slate-400 text-sm">Admin Management System</p>
        </div>

        <nav className="space-y-2 flex-1">
          {nav.map((item) => {
            const Icon = item.icon;

            const active =
              loc.pathname === item.to ||
              (item.to !== "/admin" && loc.pathname.startsWith(item.to));

            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 transition ${
                  active
                    ? "bg-white text-slate-950"
                    : "text-slate-300 hover:bg-slate-800"
                }`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 pt-4">
          <p className="font-semibold">{user.name || "System Admin"}</p>
          <p className="text-sm text-slate-400">{user.role || "admin"}</p>

          <button
            onClick={logout}
            className="mt-4 flex items-center gap-2 text-red-300 hover:text-red-200"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-8 overflow-auto bg-slate-100">
        <Outlet />
      </main>
    </div>
  );
}