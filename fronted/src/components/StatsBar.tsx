import { Briefcase, GraduationCap, MapPin, Users } from "lucide-react";
import { motion } from "framer-motion";

const stats = [
  { label: "Active Jobs", value: "12,450+", icon: Briefcase, color: "text-accent" },
  { label: "Categories", value: "25+", icon: GraduationCap, color: "text-info" },
  { label: "States Covered", value: "36", icon: MapPin, color: "text-emerald" },
  { label: "Registered Users", value: "2.4L+", icon: Users, color: "text-warning" },
];

export default function StatsBar() {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.1, duration: 0.4 }}
          className="rounded-xl border border-border bg-card p-4 text-center shadow-card"
        >
          <stat.icon className={`mx-auto mb-2 h-6 w-6 ${stat.color}`} />
          <div className="font-display text-2xl font-bold text-foreground">{stat.value}</div>
          <div className="text-xs text-muted-foreground">{stat.label}</div>
        </motion.div>
      ))}
    </div>
  );
}

