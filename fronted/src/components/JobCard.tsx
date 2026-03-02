import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Bookmark,
  MapPin,
  GraduationCap,
  Calendar,
  Users,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

interface JobCardProps {
  job: any;
  index?: number;
  onSave?: (jobId: string) => void;
  saved?: boolean;
  applied?: boolean;
  onApply: (id: string) => void;
  status: string;   // 👈 add this
}

export default function JobCard({
  job,
  index = 0,
  onSave,
  saved = false,
  applied = false,
  onApply,
  status,
}: JobCardProps) {
  const daysLeft =
    job.last_date
      ? Math.max(
          0,
          Math.ceil(
            (new Date(job.last_date).getTime() - Date.now()) /
              (1000 * 60 * 60 * 24)
          )
        )
      : 0;

  // Optional saved date support
  const savedDate = job.saved_at ? new Date(job.saved_at) : null;
  const daysAgo = savedDate
    ? Math.floor((Date.now() - savedDate.getTime()) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ delay: index * 0.05, duration: 0.35 }}
      whileHover={{ y: -3 }}
      className="group relative rounded-xl border bg-card p-5 shadow-sm hover:shadow-md transition-all duration-300"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {job.category_name && (
              <Badge variant="info">{job.category_name}</Badge>
            )}
            
          </div>

          <Link to={`/job/${job.id}`}>
            <h3 className="font-semibold text-lg hover:text-primary transition">
              {job.title}
            </h3>
          </Link>

          <p className="text-sm text-muted-foreground">
            {job.organization}
          </p>

          {saved && daysAgo !== null && (
            <p className="text-xs text-muted-foreground mt-1">
              Saved {daysAgo === 0 ? "today" : `${daysAgo} day${daysAgo > 1 ? "s" : ""} ago`}
            </p>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => onSave?.(job.id)}
          className={`transition-transform duration-200 ${
            saved ? "text-yellow-500" : "text-muted-foreground"
          }`}
        >
          <motion.div
            whileTap={{ scale: 0.8 }}
            whileHover={{ scale: 1.1 }}
          >
            <Bookmark
              className={`h-5 w-5 ${
                saved ? "fill-yellow-500" : ""
              }`}
            />
          </motion.div>
        </Button>
      </div>
      <span
  className={`text-xs font-medium px-2 py-1 rounded-full ${
    status === "Active"
      ? "bg-green-100 text-green-700"
      : status === "Closing Soon"
      ? "bg-yellow-100 text-yellow-700"
      : "bg-red-100 text-red-700"
  }`}
>
  {status}
</span>


      <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" />
          {job.state_name}
        </span>

        <span className="flex items-center gap-1">
          <GraduationCap className="h-3.5 w-3.5" />
          {job.qualification_required}
        </span>

        <span className="flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5" />
          {job.last_date
            ? new Date(job.last_date).toLocaleDateString("en-IN")
            : "-"}
        </span>

        <span className="flex items-center gap-1">
          <Users className="h-3.5 w-3.5" />
          {job.vacancies ?? 0} vacancies
        </span>
      </div>

      <div className="mt-5 flex items-center justify-between">
  <div className="flex flex-col">
    <span className="text-lg font-semibold">
      {job.salary_range}
    </span>
    <span className="text-xs text-muted-foreground">
      Last Date:{" "}
      {job.last_date
        ? new Date(job.last_date).toLocaleDateString("en-IN")
        : "-"}
    </span>
  </div>

  <div className="flex items-center gap-3">
    {/* Status Badge */}
    <span
      className={`text-xs font-medium px-3 py-1 rounded-full ${
        status === "Active"
          ? "bg-green-100 text-green-700"
          : status === "Closing Soon"
          ? "bg-yellow-100 text-yellow-700"
          : "bg-red-100 text-red-700"
      }`}
    >
      {status}
    </span>

    {/* Apply Button */}
    <Button
      size="sm"
      disabled={status === "Expired" || applied}
      onClick={() => onApply(job.id)}
      className="px-4"
    >
      {status === "Expired"
        ? "Expired"
        : applied
        ? "Applied"
        : "Apply"}
    </Button>

    {/* View Details */}
    <Link to={`/job/${job.id}`}>
      <Button variant="ghost" size="sm">
        <ArrowRight className="h-4 w-4" />
      </Button>
    </Link>
  </div>
</div>
    </motion.div>
  );
}