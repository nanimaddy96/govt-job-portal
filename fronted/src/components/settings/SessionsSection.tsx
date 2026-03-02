import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function SessionsSection() {
  const token = localStorage.getItem("token");
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const res = await fetch(`${API}/api/auth/sessions`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      setSessions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const logoutSession = async (id: string) => {
    try {
      setLoading(true);

      await fetch(`${API}/api/auth/sessions/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      await fetchSessions();
      alert("Session logged out successfully");
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const logoutAllSessions = async () => {
    try {
      setLoading(true);

      await fetch(`${API}/api/auth/sessions`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      await fetchSessions();
      alert("Logged out from all other devices successfully");
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-card p-6 rounded-xl shadow-card border">
      
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">
          Active Sessions
        </h2>

        {sessions.length > 1 && (
          <Button
            variant="outline"
            disabled={loading}
            onClick={logoutAllSessions}
          >
            Logout from All Devices
          </Button>
        )}
      </div>

      {sessions.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No active sessions found.
        </p>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => (
            <div
              key={session.id}
              className="flex justify-between items-center border p-4 rounded-lg hover:shadow-sm transition"
            >
              <div className="space-y-1">
                <div className="text-sm font-medium">
                  {session.device_name || "Unknown Device"}
                </div>

                <div className="text-xs text-muted-foreground">
                  {session.city || "Unknown City"},{" "}
                  {session.country || "Unknown Country"}
                </div>

                <div className="text-xs text-muted-foreground">
                  IP: {session.ip_address}
                </div>

                <div className="text-xs text-muted-foreground">
                  {new Date(session.created_at).toLocaleString()}
                </div>
              </div>

              <Button
                size="sm"
                variant="destructive"
                disabled={loading}
                onClick={() => logoutSession(session.id)}
              >
                Logout
              </Button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}