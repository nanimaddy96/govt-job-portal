  import { useEffect, useState } from "react";
  import { useSearchParams } from "react-router-dom";
  import { Button } from "@/components/ui/button";
  import { Badge } from "@/components/ui/badge";
  import {
    Briefcase,
    Users,
    FileText,
    TrendingUp,
  } from "lucide-react";
  import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
  } from "recharts";
  import {
  CartesianGrid,
  Line,
} from "recharts";
  import AdminLayout from "@/components/admin/AdminLayout";
  import AdminAddJob from "@/pages/AdminAddJob";
  import AdminEditJob from "@/pages/AdminEditJob";
  import { useNavigate } from "react-router-dom";

  const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const JobsTab = ({ token }: { token: string | null }) => {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState<any[]>([]);
    const [loadingJobs, setLoadingJobs] = useState(true);
    
    const [jobStatusFilter, setJobStatusFilter] = useState("ALL");
    const [levelFilter, setLevelFilter] = useState("");
    const [stateFilter, setStateFilter] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    const [states, setStates] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 10;

    // ================= FETCH STATES =================
    const fetchStates = async () => {
      const res = await fetch(`${API}/api/jobs/states`);
      const data = await res.json();
      setStates(data || []);
    };

    // ================= FETCH CATEGORIES =================
    const fetchCategories = async () => {
      if (!levelFilter) return;

      let url = "";

      if (levelFilter === "central") {
        url = `${API}/api/jobs/categories/0`;
      } else if (levelFilter === "state" && stateFilter) {
        url = `${API}/api/jobs/categories/${stateFilter}`;
      }

      if (url) {
        const res = await fetch(url);
        const data = await res.json();
        setCategories(data || []);
      }
    };

    // ================= FETCH JOBS =================
    const fetchJobs = async () => {
      setLoadingJobs(true);

      const params = new URLSearchParams();

      if (jobStatusFilter !== "ALL") params.append("status", jobStatusFilter);
      if (levelFilter) params.append("level", levelFilter);
      if (stateFilter) params.append("stateId", stateFilter);
      if (categoryFilter) params.append("categoryId", categoryFilter);
      if (searchTerm) params.append("search", searchTerm);

      params.append("page", currentPage.toString());
      params.append("limit", limit.toString());

      const res = await fetch(
        `${API}/api/admin/jobs?${params.toString()}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const data = await res.json();

      setJobs(data.jobs || []);
      setTotalPages(data.totalPages || 1);
      setLoadingJobs(false);
    };

    useEffect(() => {
      fetchStates();
    }, []);

    useEffect(() => {
      fetchCategories();
    }, [levelFilter, stateFilter]);

    useEffect(() => {
      fetchJobs();
    }, [
      jobStatusFilter,
      levelFilter,
      stateFilter,
      categoryFilter,
      searchTerm,
      currentPage
    ]);

    const approveJob = async (jobId: number) => {
  await fetch(`${API}/api/jobs/approve/${jobId}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchJobs();
    };

    const holdJob = async (jobId: number) => {
  await fetch(`${API}/api/jobs/hold/${jobId}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchJobs();
    };

    const deleteJob = async (jobId: number) => {
      if (!confirm("Delete this job?")) return;

      await fetch(`${API}/api/jobs/${jobId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      fetchJobs();
    };

    return (
      <div>
        <div className="flex justify-between items-center mb-6">
  <h2 className="text-xl font-semibold text-white">
    Manage Jobs
  </h2>

  <Button
    onClick={() => navigate("/dashboard?tab=add-job")}
    className="bg-emerald-600 hover:bg-emerald-700"
  >
    + Add Job
  </Button>
</div>
        {/* ================= FILTERS ================= */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">

          <input
            type="text"
            placeholder="Search job title or organization..."
            value={searchTerm}
            onChange={(e) => {
              setCurrentPage(1);
              setSearchTerm(e.target.value);
            }}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />

          <select
            value={jobStatusFilter}
            onChange={(e) => {
              setCurrentPage(1);
              setJobStatusFilter(e.target.value);
            }}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="ALL">All Status</option>
            <option value="active">Active</option>
            <option value="PENDING">Pending</option>
            <option value="ON_HOLD">On Hold</option>
          </select>

          <select
            value={levelFilter}
            onChange={(e) => {
              setCurrentPage(1);
              setLevelFilter(e.target.value);
              setStateFilter("");
              setCategoryFilter("");
            }}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Levels</option>
            <option value="central">Central</option>
            <option value="state">State</option>
          </select>

          {levelFilter === "state" && (
            <select
              value={stateFilter}
              onChange={(e) => {
                setCurrentPage(1);
                setStateFilter(e.target.value);
                setCategoryFilter("");
              }}
              className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">All States</option>
              {states
                .filter((s) => s.level === "state")
                .map((state) => (
                  <option key={state.id} value={state.id}>
                    {state.name}
                  </option>
                ))}
            </select>
          )}

          {categories.length > 0 && (
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCurrentPage(1);
                setCategoryFilter(e.target.value);
              }}
              className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* ================= TABLE ================= */}
        {loadingJobs ? (
          <div>Loading jobs...</div>
        ) : (
          <>
<div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">              <table className="w-full text-sm text-slate-300">
                <thead className="bg-slate-800 text-slate-400 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="p-3 text-left">Title</th>
                    <th className="p-3 text-left">Organization</th>
                    <th className="p-3 text-left">State</th>
                    <th className="p-3 text-left">Category</th>
                    <th className="p-3 text-left">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job) => (
                    <tr key={job.id} className="border-t border-slate-800 hover:bg-slate-800/60 transition-all">
                      <td className="p-3">{job.title}</td>
                      <td className="p-3">{job.organization}</td>
                      <td className="p-3">{job.state_name}</td>
                      <td className="p-3">{job.category_name}</td>
                      <td className="p-3">
                        <Badge
  className={`px-3 py-1 rounded-full text-xs font-semibold ${
    job.status === "active"
      ? "bg-emerald-500/20 text-emerald-500"
      : job.status === "PENDING"
      ? "bg-yellow-500/20 text-yellow-400"
      : job.status === "ON_HOLD"
      ? "bg-orange-500/20 text-orange-500"
      : "bg-gray-500/20 text-gray-400"
  }`}
>
  {job.status}
</Badge>
                      </td>
                      <td className="p-3">
  <div className="flex justify-end gap-2 flex-wrap">
                        <Button size="sm"   className="h-8 px-3 text-xs"
onClick={() => approveJob(job.id)}>
                          Approve
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => holdJob(job.id)}>
                          Hold
                        </Button>
                        <Button
  size="sm"
  className="bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600"
  onClick={() =>
    navigate(`/dashboard?tab=edit-job&id=${job.id}`)
  }
>
  Edit
</Button>
                        <Button size="sm" variant="destructive" onClick={() => deleteJob(job.id)}>
                          Delete
                        </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ================= PAGINATION ================= */}
            <div className="flex justify-center items-center gap-4 mt-6">
              <Button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => prev - 1)}
              >
                Previous
              </Button>

              <span>
                Page {currentPage} of {totalPages}
              </span>

              <Button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((prev) => prev + 1)}
              >
                Next
              </Button>
            </div>
          </>
        )}
      </div>
    );
  };
  export default function AdminDashboard() {
    const token = localStorage.getItem("token");
    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get("tab") || "dashboard";

    const [users, setUsers] = useState<any[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [remarks, setRemarks] = useState("");
    const [documents, setDocuments] = useState<any[]>([]);
const [docUser, setDocUser] = useState<any>(null);
const openDocuments = async (user: any) => {
  setDocUser(user);

  const res = await fetch(
    `${API}/api/admin/user-documents/${user.id}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  const data = await res.json();
  setDocuments(data || []);
};

    useEffect(() => {
    if (activeTab === "users") fetchUsers();
    if (activeTab === "dashboard") fetchStats();
  }, [activeTab, search, statusFilter]);

    const fetchUsers = async () => {
      const res = await fetch(
        `${API}/api/admin/users?search=${search}&status=${statusFilter}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      setUsers(data || []);
      setLoading(false);
    };

    const fetchStats = async () => {
    setLoading(true);

    const res = await fetch(`${API}/api/admin/stats`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    setStats(data || null);

    setLoading(false);
  };

    const verifyUser = async (userId: string) => {
  try {
    const res = await fetch(`${API}/api/admin/verify/${userId}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();

    if (res.ok) {
      alert("✅ User approved successfully");
      setDocUser(null);     // close documents modal
      fetchUsers();         // refresh table
    } else {
      alert(data.message || "Something went wrong");
    }

  } catch (err) {
    console.error(err);
    alert("Server error");
  }
};

    const rejectUser = async (userId: string) => {
  try {
    const res = await fetch(`${API}/api/admin/reject/${userId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ remarks }),
    });

    const data = await res.json();

    if (res.ok) {
      alert("❌ User rejected successfully");

      setSelectedUser(null);
      setDocUser(null);   // close documents modal
      setRemarks("");
      fetchUsers();
    } else {
      alert(data.message || "Something went wrong");
    }

  } catch (err) {
    console.error(err);
    alert("Server error");
  }
};

    /* ================= JOBS TAB ================= */

    
    /* ================= RETURN ================= */

    return (
      <AdminLayout>
<div className="min-h-screen bg-slate-950 text-slate-200 px-6 py-4">        <h1 className="text-xl font-semibold text-white tracking-tight mb-6">🛡 Admin Dashboard</h1>

        {/* ================= EXECUTIVE KPI SECTION ================= */}
  {activeTab === "dashboard" && loading && (
    <div className="text-slate-400">Loading analytics...</div>
  )}
  {activeTab === "dashboard" && !loading && stats && (
    <>  
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
    {[
  {
    label: "Total Users",
    value: stats.totalUsers,
    icon: Users,
    accent: "from-blue-500 to-blue-600",
    trend: stats.usersTrend,
  },
  {
    label: "Total Jobs",
    value: stats.totalJobs,
    icon: Briefcase,
    accent: "from-emerald-500 to-emerald-600",
    trend: stats.jobsTrend,
  },
  {
    label: "Total Applications",
    value: stats.totalApplications,
    icon: FileText,
    accent: "from-amber-500 to-amber-600",
    trend: stats.applicationsTrend,
  },
  {
    label: "Verified Users",
    value: stats.verifiedUsers,
    icon: TrendingUp,
    accent: "from-indigo-500 to-indigo-600",
    trend: stats.verifiedTrend,
  },
    ].map((stat) => (
      <div
        key={stat.label}
className="relative bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 rounded-xl p-4 shadow-md hover:shadow-blue-500/10 transition-all duration-300">        {/* Top Accent Bar */}
<div
  className={`absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r ${stat.accent} rounded-t-2xl`}
/>
        <div className="flex items-center justify-between mb-6">
<div className="text-slate-500 text-xs uppercase tracking-wider">
              {stat.label}
          </div>
          <div className="p-2 bg-slate-800 rounded-lg">
            <stat.icon className="h-5 w-5 text-slate-300" />
          </div>
        </div>

<div className="text-2xl font-semibold text-white">          {stat.value}
        </div>
        {stat.trend !== undefined && (
    <div
      className={`mt-2 text-sm font-medium ${
stat.trend >= 0 ? "text-emerald-500" : "text-rose-500"      }`}
    >
      {stat.trend >= 0 ? "▲" : "▼"} {Math.abs(stat.trend)}% this week
    </div>
  )}
      </div>
    ))}
  </div>

            {/* ================= STATUS BREAKDOWN ================= */}
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">

    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md">
      <div className="text-slate-500 text-xs uppercase tracking-wide mb-1">Active Jobs</div>
      <div className="text-2xl font-bold text-emerald-500">
        {stats.activeJobs}
      </div>
    </div>

    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md">
      <div className="text-slate-500 text-xs uppercase tracking-wide mb-1">Pending Jobs</div>
      <div className="text-2xl font-bold text-amber-500">
        {stats.pendingJobs}
      </div>
    </div>

    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md">
      <div className="text-slate-500 text-xs uppercase tracking-wide mb-1">On Hold Jobs</div>
      <div className="text-2xl font-bold text-red-500">
        {stats.onHoldJobs}
      </div>
    </div>

    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md">
      <div className="text-slate-500 text-xs uppercase tracking-wide mb-1">Pending Users</div>
      <div className="text-2xl font-bold text-orange-500">
        {stats.pendingUsers}
      </div>
    </div>

  </div>

            {stats.applicationsPerDay && (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-slate-200">
          Applications (Last 7 Days)
        </h2>
        <span className="text-sm text-slate-400">
          Real-time analytics
        </span>
        {stats.applicationsTrend !== undefined && (
  <div
    className={`text-sm font-medium mt-4 ${
      stats.applicationsTrend >= 0
  ? "text-emerald-500"
  : "text-rose-500"
    }`}
  >
    {stats.applicationsTrend >= 0 ? "▲" : "▼"}{" "}
    {Math.abs(stats.applicationsTrend)}%
    <span className="text-xs text-slate-400 ml-1">
      vs last week
    </span>
  </div>
)}
      </div>

      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={stats.applicationsPerDay}>
  <defs>
    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.9}/>
      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.2}/>
    </linearGradient>
  </defs>

  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis
  dataKey="date"
  stroke="#94a3b8"
  tick={{ fill: "#94a3b8", fontSize: 12 }}
  tickFormatter={(value) =>
    new Date(value).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    })
  }
/>
          <YAxis
  stroke="#94a3b8"
  tick={{ fill: "#94a3b8", fontSize: 12 }}
  allowDecimals={false}
  domain={[0, 'dataMax + 1']}
/>
          <Tooltip
  contentStyle={{
    backgroundColor: "#0f172a",
    border: "1px solid #334155",
    borderRadius: "10px",
    color: "#e2e8f0",
  }}
  formatter={(value: any) => [`${value} Applications`, "Count"]}
  labelFormatter={(label) =>
    new Date(label).toLocaleDateString("en-IN", {
      weekday: "short",
      day: "2-digit",
      month: "short",
    })
  }
/>
          <Bar
  dataKey="count"
  fill="url(#barGradient)"
  radius={[8, 8, 0, 0]}
  animationDuration={800}
  barSize={40}
/>

<Line
  type="monotone"
  dataKey="count"
  stroke="#60a5fa"
  strokeWidth={2}
  dot={{ r: 4 }}
/>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )}
  </>
)}

        {activeTab === "users" && (
  <div>
    {/* Search + Filter */}
    <div className="flex gap-4 mb-6">
      <input
        type="text"
        placeholder="Search name or email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 w-1/3 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      />

      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      >
        <option value="">All</option>
        <option value="PENDING">Pending</option>
        <option value="VERIFIED">Verified</option>
        <option value="REJECTED">Rejected</option>
      </select>
    </div>

    {/* Table */}
    {loading ? (
      <div>Loading users...</div>
    ) : (
<div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">        <table className="w-full text-sm text-slate-300">
          <thead className="bg-slate-800 text-slate-400 text-xs uppercase tracking-wider">
            <tr>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-left">State</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Verified At</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr
  key={user.id}
  className="border-t border-slate-800 hover:bg-slate-800/60 transition-all"
>
  {/* NAME */}
  <td className="p-3">{user.full_name}</td>

  {/* EMAIL */}
  <td className="p-3">{user.email}</td>

  {/* STATE */}
  <td className="p-3">{user.state || "-"}</td>

  {/* STATUS */}
  <td className="p-3">
    <Badge
      className={`px-3 py-1 rounded-full text-xs font-semibold ${
        user.verification_status === "VERIFIED"
          ? "bg-emerald-500/20 text-emerald-400"
          : user.verification_status === "REJECTED"
          ? "bg-rose-500/20 text-rose-400"
          : "bg-yellow-500/20 text-yellow-400"
      }`}
    >
      {user.verification_status}
    </Badge>
  </td>

  {/* VERIFIED AT */}
  <td className="p-3 text-slate-400 text-xs">
    {user.verified_at
      ? new Date(user.verified_at).toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "-"}
  </td>

  {/* ACTIONS */}
  <td className="p-3 text-right">
    <div className="flex justify-end gap-2">
      <Button
  size="sm"
  onClick={() => openDocuments(user)}
>
  View Docs
</Button>
    </div>
  </td>
</tr>
            ))}
          </tbody>
        </table>
      </div>
    )}

    {/* Reject Modal */}
    {selectedUser && (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
        <div className="bg-slate-900 p-6 rounded-lg w-96">
          <h2 className="text-lg mb-4">Reject User</h2>

          <textarea
            placeholder="Enter rejection reason..."
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            className="w-full border rounded p-2 mb-4 bg-slate-800"
          />

          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => setSelectedUser(null)}
            >
              Cancel
            </Button>

            <Button
              variant="destructive"
              onClick={() => rejectUser(selectedUser.id)}
            >
              Confirm Reject
            </Button>
          </div>
        </div>
      </div>
    )}
    {docUser && (
  <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
    <div className="bg-slate-900 border border-slate-700 p-6 rounded-xl w-[600px] max-h-[80vh] overflow-y-auto">

      <h2 className="text-lg font-semibold mb-4">
        Documents — {docUser.full_name}
      </h2>

      {documents.length === 0 ? (
        <div className="text-slate-400">No documents uploaded.</div>
      ) : (
        <div className="space-y-4">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex justify-between items-center bg-slate-800 p-3 rounded-lg"
            >
              <div>
                <div className="text-sm font-medium">
                  {doc.document_type}
                </div>
                <div className="text-xs text-slate-400">
                  {new Date(doc.uploaded_at).toLocaleString("en-IN")}
                </div>
              </div>

              <a
                href={doc.file_url}
                target="_blank"
                rel="noreferrer"
                className="text-blue-400 text-sm hover:underline"
              >
                View
              </a>
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-end gap-3 mt-6">
        {docUser.verification_status === "PENDING" && (
          <>
            <Button onClick={() => verifyUser(docUser.id)}>
              Approve
            </Button>

            <Button
              variant="destructive"
              onClick={() => setSelectedUser(docUser)}
            >
              Reject
            </Button>
          </>
        )}

        <Button
          variant="secondary"
          onClick={() => {
            setDocUser(null);
            setDocuments([]);
          }}
        >
          Close
        </Button>
      </div>
    </div>
  </div>
)}
  </div>
)}
        {activeTab === "jobs" && <JobsTab token={token} />}
        {activeTab === "add-job" && <AdminAddJob />}
        {activeTab === "edit-job" && <AdminEditJob />}
        {activeTab === "reports" && <div>Reports Coming Soon...</div>}
          </div>
      </AdminLayout>
    );
  }