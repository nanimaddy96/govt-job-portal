import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Briefcase,
  Search,
  BookmarkCheck,
  FileText,
  LayoutDashboard,
  User,
  Bell,
  Home,
} from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/explore", label: "Explore Jobs", icon: Search },
  { to: "/saved", label: "Saved", icon: BookmarkCheck },
  { to: "/applied", label: "Applied", icon: FileText },
];

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);

  const [savedCount, setSavedCount] = useState(0);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);

    if (token) {
      fetchSavedCount();
      fetchNotifications();
    }

    window.addEventListener("saved-updated", fetchSavedCount);
    return () =>
      window.removeEventListener("saved-updated", fetchSavedCount);
  }, []);

  const fetchSavedCount = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const res = await fetch(`${API}/api/saved-jobs`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    if (Array.isArray(data)) setSavedCount(data.length);
  };

  const fetchNotifications = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const res = await fetch(`${API}/api/notifications`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();

    if (Array.isArray(data)) {
      setNotifications(data);
      setUnreadCount(data.filter((n: any) => n.is_read === 0).length);
    }
  };

  const markAsRead = async (id: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    await fetch(`${API}/api/notifications/${id}/read`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
    });

    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, is_read: 1 } : n
      )
    );

    setUnreadCount((prev) => Math.max(prev - 1, 0));
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
    window.location.reload();
  };

  return (
    <header className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
            <Briefcase className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold">
            Job <span className="text-primary">Basket</span>
          </span>
        </Link>

        {/* CENTER NAV (Logged In Only) */}
        {isLoggedIn && (
          <nav className="hidden md:flex items-center gap-2">
            {navItems.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link key={item.to} to={item.to} className="relative">
                  <Button
                    variant={active ? "secondary" : "ghost"}
                    size="sm"
                  >
                    <item.icon className="h-4 w-4 mr-1" />
                    {item.label}
                  </Button>

                  {item.to === "/saved" && savedCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] px-1.5 rounded-full">
                      {savedCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        )}

        {/* RIGHT SIDE */}
        <div className="hidden md:flex items-center gap-4">

          {/* LOGGED OUT */}
          {!isLoggedIn && (
            <>
              <Link to="/explore">
                <Button variant="ghost" size="sm">
                  Find Jobs
                </Button>
              </Link>

              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>

              <Link to="/login?mode=register">
                <Button size="sm">
                  Create Account
                </Button>
              </Link>
            </>
          )}

          {/* LOGGED IN */}
          {isLoggedIn && (
            <>
              <div
                onClick={() => navigate("/government-selection")}
                className="flex h-9 w-9 items-center justify-center rounded-full cursor-pointer hover:bg-muted"
              >
                <Home className="h-5 w-5" />
              </div>

              {/* Notifications */}
              <div
                className="relative"
                onMouseEnter={() => setNotificationOpen(true)}
                onMouseLeave={() => setNotificationOpen(false)}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-muted cursor-pointer relative">
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] text-white">
                      {unreadCount}
                    </span>
                  )}
                </div>

                <AnimatePresence>
                  {notificationOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 mt-3 w-80 bg-white border rounded-xl shadow-lg p-4 z-50"
                    >
                      <h3 className="font-semibold mb-3">
                        Notifications
                      </h3>

                      {notifications.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.slice(0, 3).map((n) => (
                          <div
                            key={n.id}
                            onClick={() => markAsRead(n.id)}
                            className={`p-3 mb-2 rounded-lg cursor-pointer transition ${
                              n.is_read ? "bg-gray-100" : "bg-blue-50"
                            }`}
                          >
                            <p className="text-sm">{n.message}</p>
                          </div>
                        ))
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Profile */}
              <div
                className="relative"
                onMouseEnter={() => setProfileOpen(true)}
                onMouseLeave={() => setProfileOpen(false)}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white cursor-pointer">
                  <User className="h-4 w-4" />
                </div>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 mt-2 w-48 rounded-lg border bg-card shadow-lg"
                    >
                      <Link
                        to="/profile"
                        className="block px-4 py-2 hover:bg-muted text-sm"
                      >
                        Profile
                      </Link>

                      <Link
                        to="/settings"
                        className="block px-4 py-2 hover:bg-muted text-sm"
                      >
                        Settings
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-muted"
                      >
                        Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}