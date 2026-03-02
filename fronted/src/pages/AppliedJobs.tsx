import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { FileText } from "lucide-react";
import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

interface Application {
  id: string;
  job_id: string;
  title: string;
  organization: string;
  salary_range: string;
  state_name: string;
  last_date: string;
  status: "APPLIED" | "REVIEWED" | "REJECTED" | "SELECTED";
  applied_at: string;
}

export default function AppliedJobs() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<string>("latest");

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setLoading(false);
          return;
        }

        const res = await fetch(`${API}/api/applications`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();
        setApplications(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  // =========================
  // TAB COUNTS
  // =========================
  const tabCounts = useMemo(() => {
    return {
      ALL: applications.length,
      APPLIED: applications.filter(a => a.status === "APPLIED").length,
      REVIEWED: applications.filter(a => a.status === "REVIEWED").length,
      REJECTED: applications.filter(a => a.status === "REJECTED").length,
      SELECTED: applications.filter(a => a.status === "SELECTED").length,
    };
  }, [applications]);

  // =========================
  // FILTER + SORT
  // =========================
  const filteredApplications = useMemo(() => {
    let data =
      activeTab === "ALL"
        ? applications
        : applications.filter((app) => app.status === activeTab);

    if (sortBy === "latest") {
      data = [...data].sort(
        (a, b) =>
          new Date(b.applied_at).getTime() -
          new Date(a.applied_at).getTime()
      );
    }

    if (sortBy === "oldest") {
      data = [...data].sort(
        (a, b) =>
          new Date(a.applied_at).getTime() -
          new Date(b.applied_at).getTime()
      );
    }

    if (sortBy === "lastdate") {
      data = [...data].sort(
        (a, b) =>
          new Date(a.last_date).getTime() -
          new Date(b.last_date).getTime()
      );
    }

    return data;
  }, [applications, activeTab, sortBy]);

  // =========================
  // WITHDRAW
  // =========================
  const handleWithdraw = async (applicationId: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const confirmWithdraw = window.confirm(
      "Are you sure you want to withdraw this application?"
    );
    if (!confirmWithdraw) return;

    await fetch(`${API}/api/applications/${applicationId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    setApplications((prev) =>
      prev.filter((app) => app.id !== applicationId)
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "APPLIED":
        return "bg-blue-100 text-blue-700";
      case "REVIEWED":
        return "bg-yellow-100 text-yellow-700";
      case "REJECTED":
        return "bg-red-100 text-red-700";
      case "SELECTED":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const tabs = ["ALL", "APPLIED", "REVIEWED", "REJECTED", "SELECTED"];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container py-8">
        <h1 className="text-3xl font-bold mb-6">Applied Jobs</h1>

        {/* Tabs */}
        <div className="flex gap-3 mb-6 flex-wrap">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-full text-sm font-medium border flex items-center gap-2 transition
                ${
                  activeTab === tab
                    ? "bg-primary text-white border-primary"
                    : "bg-white text-gray-600 border-gray-300 hover:bg-gray-100"
                }`}
            >
              {tab}
              <span className="text-xs bg-white text-black px-2 py-0.5 rounded-full">
                {tabCounts[tab as keyof typeof tabCounts]}
              </span>
            </button>
          ))}
        </div>

        {/* Sorting */}
        <div className="mb-6">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border px-3 py-2 rounded-md"
          >
            <option value="latest">Sort: Latest Applied</option>
            <option value="oldest">Sort: Oldest Applied</option>
            <option value="lastdate">Sort: Last Date</option>
          </select>
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : filteredApplications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <FileText className="h-10 w-10 text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold">No applications</h2>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab + sortBy}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
            >
              {filteredApplications.map((app) => (
                <div
                  key={app.id}
                  className="rounded-xl border p-5 bg-white shadow-sm"
                >
                  <div className="flex justify-between items-start">
                    <h2 className="text-lg font-semibold">
                      {app.title}
                    </h2>

                    <span
                      className={`text-xs font-medium px-3 py-1 rounded-full ${getStatusColor(
                        app.status
                      )}`}
                    >
                      {app.status}
                    </span>
                  </div>

                  <p className="text-sm text-muted-foreground mt-1">
                    {app.organization}
                  </p>

                  <div className="mt-3 space-y-1 text-sm">
                    <p>📍 {app.state_name}</p>
                    <p>💰 {app.salary_range}</p>
                    <p>
                      📅 Applied on{" "}
                      {new Date(app.applied_at).toLocaleDateString()}
                    </p>
                    <p>
                      ⏳ Last Date:{" "}
                      {new Date(app.last_date).toLocaleDateString()}
                    </p>
                  </div>

                  {app.status === "APPLIED" && (
                    <button
                      onClick={() => handleWithdraw(app.id)}
                      className="mt-4 text-sm text-red-600 hover:underline"
                    >
                      Withdraw Application
                    </button>
                  )}
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </main>
      <Footer />
    </div>
  );
}