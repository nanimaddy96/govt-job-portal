import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JobCard from "@/components/JobCard";
import JobSkeleton from "@/components/JobSkeleton";
import { useEffect, useState, useMemo } from "react";
import { AnimatePresence } from "framer-motion";
import { Bookmark, Search } from "lucide-react";
import { Link } from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function SavedJobs() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [allJobs, setAllJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("latest");
  const [toast, setToast] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    fetch(`${API}/api/saved-jobs`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setJobs(data);
      })
      .finally(() => setLoading(false));

    fetch(`${API}/api/jobs`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setAllJobs(data);
      });
  }, []);

  const handleUnsave = async (jobId: number) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    await fetch(`${API}/api/saved-jobs/${jobId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    setJobs((prev) => prev.filter((job) => job.id !== jobId));

    setToast("Removed from saved");
    setTimeout(() => setToast(""), 2500);

    window.dispatchEvent(new Event("saved-updated"));
  };

  /* ---------------- SEARCH ---------------- */
  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const text = search.toLowerCase();
      return (
        job.title?.toLowerCase().includes(text) ||
        job.organization?.toLowerCase().includes(text) ||
        job.state_name?.toLowerCase().includes(text)
      );
    });
  }, [jobs, search]);

  /* ---------------- SORT ---------------- */
  const sortedJobs = useMemo(() => {
    if (sort === "closing") {
      return [...filteredJobs].sort(
        (a, b) =>
          new Date(a.last_date).getTime() -
          new Date(b.last_date).getTime()
      );
    }

    if (sort === "salary") {
      return [...filteredJobs].sort((a, b) =>
        (b.salary_range || "").localeCompare(a.salary_range || "")
      );
    }

    return filteredJobs;
  }, [filteredJobs, sort]);

  /* ---------------- STATS ---------------- */
  const activeCount = jobs.filter((j) => j.status === "active").length;

  const closingSoonCount = jobs.filter((j) => {
    if (!j.last_date) return false;
    const days =
      (new Date(j.last_date).getTime() - Date.now()) /
      (1000 * 60 * 60 * 24);
    return days <= 7 && days > 0;
  }).length;

  /* ---------------- AI RECOMMENDATION ---------------- */
  const aiRecommended = useMemo(() => {
    if (jobs.length === 0) return [];

    const categoryCount: Record<string, number> = {};
    const stateCount: Record<string, number> = {};

    jobs.forEach((job) => {
      if (job.category_name)
        categoryCount[job.category_name] =
          (categoryCount[job.category_name] || 0) + 1;

      if (job.state_name)
        stateCount[job.state_name] =
          (stateCount[job.state_name] || 0) + 1;
    });

    const topCategory = Object.keys(categoryCount).sort(
      (a, b) => categoryCount[b] - categoryCount[a]
    )[0];

    const topState = Object.keys(stateCount).sort(
      (a, b) => stateCount[b] - stateCount[a]
    )[0];

    return allJobs
      .filter(
        (job) =>
          job.category_name === topCategory &&
          job.state_name === topState &&
          !jobs.some((saved) => saved.id === job.id)
      )
      .slice(0, 3);
  }, [jobs, allJobs]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 container py-8 space-y-8">

        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            Saved Jobs
            <span className="bg-primary/10 text-primary text-sm px-3 py-1 rounded-full">
              {jobs.length}
            </span>
          </h1>

          <div className="flex gap-3 w-full md:w-auto">
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search saved jobs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border rounded-md pl-9 pr-3 py-2 text-sm bg-background"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="border rounded px-3"
            >
              <option value="latest">Latest</option>
              <option value="closing">Closing Soon</option>
              <option value="salary">Highest Salary</option>
            </select>
          </div>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 border rounded-xl bg-card">
            <p className="text-sm text-muted-foreground">Total Saved</p>
            <p className="text-2xl font-semibold">{jobs.length}</p>
          </div>

          <div className="p-4 border rounded-xl bg-card">
            <p className="text-sm text-muted-foreground">Active Jobs</p>
            <p className="text-2xl font-semibold">{activeCount}</p>
          </div>

          <div className="p-4 border rounded-xl bg-card">
            <p className="text-sm text-muted-foreground">Closing Soon</p>
            <p className="text-2xl font-semibold">{closingSoonCount}</p>
          </div>
        </div>

        {/* JOB LIST */}
        {loading ? (
          <>
            <JobSkeleton />
            <JobSkeleton />
            <JobSkeleton />
          </>
        ) : sortedJobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-24 space-y-5">
            <div className="bg-primary/10 p-6 rounded-full">
              <Bookmark className="w-8 h-8 text-primary" />
            </div>

            <h2 className="text-xl font-semibold">
              No saved jobs yet
            </h2>

            <p className="text-muted-foreground max-w-sm">
              Start exploring government jobs and save the ones you’re interested in.
            </p>

            <Link
              to="/explore"
              className="px-6 py-2 bg-primary text-white rounded-lg hover:opacity-90 transition"
            >
              Explore Jobs
            </Link>
          </div>
        ) : (
          <AnimatePresence>
            <div className="grid gap-4">
              {sortedJobs.map((job, index) => (
                <JobCard
                  key={job.id}
                  job={job}
                  index={index}
                  saved
                  onSave={() => handleUnsave(job.id)}
                />
              ))}
            </div>
          </AnimatePresence>
        )}

        {/* AI RECOMMENDATION */}
        {aiRecommended.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold mb-4">
              AI Recommended for You
            </h2>
            <div className="grid gap-4">
              {aiRecommended.map((job, index) => (
                <JobCard key={job.id} job={job} index={index} />
              ))}
            </div>
          </div>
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