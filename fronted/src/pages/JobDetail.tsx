import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useParams, Link } from "react-router-dom";
import {
  MapPin,
  GraduationCap,
  Calendar,
  Users,
  ArrowLeft,
  Bookmark,
  ExternalLink,
  Clock,
  Building2,
  IndianRupee,
  CheckCircle2,
} from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function JobDetail() {
  const { id } = useParams();
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [applied, setApplied] = useState(false);
  const [saved, setSaved] = useState(false);

  // ✅ FETCH JOB FROM BACKEND
  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/jobs/${id}`
        );

        if (!res.ok) throw new Error("Not found");

        const data = await res.json();
        setJob(data);
      } catch (err) {
        setJob(null);
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  const handleApply = () => {
    if (!job) return;

    setApplied(true);
    toast.success("Opening official portal...");

    if (job.apply_link) {
      window.open(job.apply_link, "_blank", "noopener,noreferrer");
    }
  };

  const handleSave = () => {
    setSaved(!saved);
    toast.success(saved ? "Job removed from saved" : "Job saved!");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container py-20 text-center">
          Loading job details...
        </main>
        <Footer />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container py-20 text-center">
          <h1 className="font-display text-2xl font-bold">
            Job not found
          </h1>
          <Link to="/explore">
            <Button variant="amber" className="mt-4">
              Browse Jobs
            </Button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const daysLeft = job.last_date
    ? Math.max(
        0,
        Math.ceil(
          (new Date(job.last_date).getTime() - Date.now()) /
            (1000 * 60 * 60 * 24)
        )
      )
    : 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 container py-8">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Jobs
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 gap-8 lg:grid-cols-3"
        >
          {/* MAIN SECTION */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <div className="flex flex-wrap gap-2 mb-3">
                {job.category_name && (
                  <Badge variant="info">
                    {job.category_name}
                  </Badge>
                )}
                <Badge variant="emerald">Active</Badge>
                {daysLeft <= 7 && daysLeft > 0 && (
                  <Badge variant="warning">
                    ⏰ {daysLeft} days left
                  </Badge>
                )}
              </div>

              <h1 className="font-display text-3xl font-bold">
                {job.title}
              </h1>
              <p className="mt-1 text-lg text-muted-foreground">
                {job.organization}
              </p>
            </div>

            {/* DESCRIPTION */}
            <div className="rounded-xl border bg-card p-6">
              <h2 className="font-display text-lg font-semibold mb-4">
                Job Description
              </h2>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </div>

            {/* DETAILS */}
            <div className="rounded-xl border bg-card p-6">
              <h2 className="font-display text-lg font-semibold mb-4">
                Details
              </h2>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  <div>
                    <span className="text-muted-foreground">
                      Department
                    </span>
                    <p className="font-medium">
                      {job.department}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <div>
                    <span className="text-muted-foreground">
                      Location
                    </span>
                    <p className="font-medium">
                      {job.state_name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4" />
                  <div>
                    <span className="text-muted-foreground">
                      Qualification
                    </span>
                    <p className="font-medium">
                      {job.qualification_required}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  <div>
                    <span className="text-muted-foreground">
                      Vacancies
                    </span>
                    <p className="font-medium">
                      {job.vacancies}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <IndianRupee className="h-4 w-4" />
                  <div>
                    <span className="text-muted-foreground">
                      Salary
                    </span>
                    <p className="font-medium">
                      {job.salary_range}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <div>
                    <span className="text-muted-foreground">
                      Age Limit
                    </span>
                    <p className="font-medium">
                      {job.age_min} – {job.age_max} years
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SIDEBAR */}
          <div>
            <div className="rounded-xl border bg-card p-6 space-y-4 sticky top-20">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">
                  Application Deadline
                </p>
                <div className="flex items-center justify-center gap-2 mt-1">
                  <Calendar className="h-5 w-5" />
                  <span className="font-display text-xl font-bold">
                    {new Date(job.last_date).toLocaleDateString(
                      "en-IN"
                    )}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {daysLeft} days remaining
                </p>
              </div>

              <Button
                size="lg"
                className="w-full bg-amber-500 hover:bg-amber-600"
                onClick={handleApply}
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Apply Now
              </Button>

              
            </div>
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}