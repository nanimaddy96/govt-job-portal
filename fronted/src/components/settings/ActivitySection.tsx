import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function ActivitySection() {
  const token = localStorage.getItem("token");
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    const res = await fetch(`${API}/api/auth/activity`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    setLogs(data);
  };

  return (
    <section className="bg-card p-6 rounded-xl shadow-card border">
      <h2 className="text-xl font-semibold mb-4">
        Recent Activity
      </h2>

      <div className="space-y-2 text-sm">
        {logs.map((log, index) => (
          <div
            key={index}
            className="flex justify-between border-b pb-2"
          >
            <span>{log.action}</span>
            <span className="text-muted-foreground">
              {new Date(log.created_at).toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}