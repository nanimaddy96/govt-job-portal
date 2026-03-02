import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  FileText,
  LogOut,
} from "lucide-react";

export default function AdminLayout({ children }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
    window.location.reload();
  };

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { name: "Users", icon: Users, path: "/dashboard?tab=users" },
    { name: "Jobs", icon: Briefcase, path: "/dashboard?tab=jobs" },
    { name: "Add Job", icon: Briefcase, path: "/dashboard?tab=add-job" },
    { name: "Reports", icon: FileText, path: "/dashboard?tab=reports" },
  ];

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">

      {/* Sidebar */}
      <aside className="w-64 bg-slate-950 border-r border-slate-800 p-6 hidden md:flex flex-col justify-between">

        {/* Top Section */}
        <div>
          <h2 className="text-xl font-semibold tracking-wide mb-10">
            🛡 Admin Control
          </h2>

          <nav className="space-y-2">
            {menuItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
  `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
   ${
     isActive
       ? "bg-slate-800 text-white shadow-sm"
       : "text-slate-400 hover:bg-slate-800 hover:text-white"
   }`
}
              >
                <item.icon className="h-5 w-5 text-current" />
                <span className="text-sm font-medium">{item.name}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-all duration-200"
        >
          <LogOut className="h-5 w-5" />
          <span className="text-sm font-medium">Logout</span>
        </button>
      </aside>

      {/* Content Area */}
      <main className="flex-1 p-10 bg-slate-950">
        {children}
      </main>
    </div>
  );
}