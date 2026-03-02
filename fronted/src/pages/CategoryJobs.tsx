import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JobCard from "@/components/JobCard";
import { useParams, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";

const API = "http://localhost:5000";

export default function CategoryJobs() {
  const { stateId, categoryId } = useParams();
  const location = useLocation();

  const safeLevel = location.pathname.includes("/state/")
    ? "state"
    : "central";

  const [jobs, setJobs] = useState<any[]>([]);
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sort, setSort] = useState("latest");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(""), 2500);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    fetch(`${API}/api/saved-jobs`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setSavedIds(data.map((job: any) => job.id));
        }
      });
  }, []);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);

        let url = `${API}/api/jobs?level=${safeLevel}&sort=${sort}`;

        if (safeLevel === "state" && stateId) {
          url += `&stateId=${stateId}`;
        }

        if (categoryId) {
          url += `&categoryId=${categoryId}`;
        }

        if (debouncedSearch) {
          url += `&search=${debouncedSearch}`;
        }

        const res = await fetch(url);
        const data = await res.json();
        setJobs(data.jobs || []);
      } catch (error) {
        console.error("Error fetching jobs:", error);
        setJobs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [safeLevel, stateId, categoryId, sort, debouncedSearch]);

  const handleSaveToggle = async (jobId: number) => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login to save jobs.");
      return;
    }

    const isSaved = savedIds.includes(jobId);

    try {
      if (isSaved) {
        await fetch(`${API}/api/saved-jobs/${jobId}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });

        setSavedIds((prev) => prev.filter((id) => id !== jobId));
        showToast("Removed from saved");
      } else {
        await fetch(`${API}/api/saved-jobs`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ jobId }),
        });

        setSavedIds((prev) => [...prev, jobId]);
        showToast("Saved successfully");
      }

      window.dispatchEvent(new Event("saved-updated"));
    } catch (error) {
      console.error("Error toggling save:", error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 container py-8">
        <h1 className="text-3xl font-bold mb-4">
          {safeLevel === "central"
            ? "Central Government Jobs"
            : "State Government Jobs"}
        </h1>

        <div className="flex gap-4 mb-6">
          <Input
            placeholder="Search jobs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="border rounded px-3"
          >
            <option value="latest">Latest</option>
            <option value="salary">Salary</option>
            <option value="lastdate">Last Date</option>
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-accent"></div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {jobs.map((job, i) => (
                <JobCard
                  key={job.id}
                  job={job}
                  index={i}
                  saved={savedIds.includes(job.id)}
                  onSave={() => handleSaveToggle(job.id)}
                />
              ))}
            </div>

            {jobs.length === 0 && (
              <div className="mt-10 text-center text-muted-foreground">
                No jobs found.
              </div>
            )}
          </>
        )}
      </main>

      {toast && (
        <div className="fixed bottom-6 right-6 bg-black text-white px-4 py-2 rounded-lg shadow-lg text-sm">
          {toast}
        </div>
      )}

      <Footer />
    </div>
  );
}