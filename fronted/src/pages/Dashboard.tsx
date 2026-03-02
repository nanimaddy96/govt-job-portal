import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JobCard from "@/components/JobCard";
import StatsBar from "@/components/StatsBar";
import { MOCK_JOBS } from "@/data/mockData";
import { Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import AdminDashboard from "@/pages/AdminDashboard";
import { useEffect, useState } from "react";

export default function Dashboard() {
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setRole(payload.role);
      } catch (error) {
        console.error("Invalid token");
      }
    }
  }, []);

  // ✅ If Admin → Show Admin Dashboard
  if (role === "ADMIN") {
    return <AdminDashboard />;
  }

  // ✅ Default → Show User Dashboard
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container py-8">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="flex items-center gap-2 mb-6">
            <Sparkles className="h-6 w-6 text-accent" />
            <h1 className="font-display text-3xl font-bold">
              Your Dashboard
            </h1>
          </div>

          <StatsBar />

          <div className="mt-10">
            <h2 className="font-display text-xl font-semibold mb-4">
              🎯 Recommended for You
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              AI-curated jobs based on your profile and activity
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {MOCK_JOBS.slice(0, 6).map((job, i) => (
                <JobCard key={job.id} job={job} index={i} />
              ))}
            </div>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}