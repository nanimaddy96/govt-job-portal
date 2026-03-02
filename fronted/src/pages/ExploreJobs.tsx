import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JobCard from "@/components/JobCard";
import JobFilters from "@/components/JobFilters";
import JobSkeleton from "@/components/JobSkeleton";
import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function ExploreJobs() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const [savedJobs, setSavedJobs] = useState<string[]>([]);
  const [appliedJobs, setAppliedJobs] = useState<string[]>([]);

  // ✅ NEW FILTER STRUCTURE
  const [filters, setFilters] = useState({
    search: "",
    type: "",          // central | state
    stateId: "",
    categoryId: "",
    qualification: "",
  });

  // ==========================================
  // FETCH JOBS (ALL FILTERS FROM BACKEND)
  // ==========================================
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);

        const params = new URLSearchParams({
          page: String(currentPage),
          search: filters.search || "",
          level: filters.type || "",              // 🔥 important
          stateId: filters.stateId || "",
          categoryId: filters.categoryId || "",
          qualification: filters.qualification || "",
        });

        const res = await fetch(`${API}/api/jobs?${params}`);
        const data = await res.json();
        setJobs(data.jobs || []);
        setTotalPages(data.totalPages || 1);


        // Scroll to top when page changes
        window.scrollTo({ top: 0, behavior: "smooth" });

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [currentPage, filters]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    filters.search,
    filters.type,
    filters.stateId,
    filters.categoryId,
    filters.qualification,
  ]);

  // ==========================================
  // LOAD SAVED JOBS
  // ==========================================
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    fetch(`${API}/api/saved-jobs`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setSavedJobs(data.map((job: any) => String(job.id)));
        }
      })
      .catch(console.error);
  }, []);

  // ==========================================
  // LOAD APPLIED JOBS
  // ==========================================
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    fetch(`${API}/api/applications`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setAppliedJobs(data.map((job: any) => String(job.job_id)));
        }
      })
      .catch(console.error);
  }, []);

  // ==========================================
  // SAVE JOB
  // ==========================================
  const handleSave = async (id: string) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first");
      return;
    }

    if (savedJobs.includes(id)) {
      await fetch(`${API}/api/saved-jobs/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      setSavedJobs((prev) => prev.filter((j) => j !== id));
    } else {
      await fetch(`${API}/api/saved-jobs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ jobId: id }),
      });

      setSavedJobs((prev) => [...prev, id]);
    }
  };

  // ==========================================
  // APPLY JOB
  // ==========================================
  const handleApply = async (id: string) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first");
      return;
    }

    if (appliedJobs.includes(id)) return;

    await fetch(`${API}/api/applications`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ jobId: id }),
    });

    setAppliedJobs((prev) => [...prev, id]);
  };
  const getJobStatus = (lastDate?: string) => {
  if (!lastDate) return "Active"; // fallback safety

  const today = new Date();
  const closing = new Date(lastDate);

  if (isNaN(closing.getTime())) return "Active";

  today.setHours(0, 0, 0, 0);
  closing.setHours(0, 0, 0, 0);

  const diffDays =
    (closing.getTime() - today.getTime()) /
    (1000 * 60 * 60 * 24);

  if (diffDays < 0) return "Expired";
  if (diffDays <= 3) return "Closing Soon";
  return "Active";
};

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container py-8">
        <h1 className="text-3xl font-bold mb-6">Explore Jobs</h1>

        <JobFilters filters={filters} onChange={setFilters} />

        <p className="mt-4 text-sm text-muted-foreground">
          {jobs.length} jobs found
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
  {loading ? (
    Array.from({ length: 6 }).map((_, i) => (
      <JobSkeleton key={i} />
    ))
  ) : (
    jobs.map((job, i) => {
      const status = getJobStatus(job.last_date);

      return (
        <JobCard
          key={job.id}
          job={job}
          status={status}
          index={i}
          saved={savedJobs.includes(String(job.id))}
          applied={appliedJobs.includes(String(job.id))}
          onSave={(id) => handleSave(String(id))}
          onApply={(id) => handleApply(String(id))}
        />
      );
    })
  )}
</div>

        {/* Pagination */}
        <div className="flex justify-center mt-8 gap-4">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
            className="px-4 py-2 border rounded disabled:opacity-50"
          >
            Previous
          </button>

          <span className="px-4 py-2">
            Page {currentPage} of {totalPages}
          </span>

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
            className="px-4 py-2 border rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}