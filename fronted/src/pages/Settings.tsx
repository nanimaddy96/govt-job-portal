import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Lock,
  Shield,
  Monitor,
  Activity,
  AlertTriangle,
} from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import AccountSection from "@/components/settings/AccountSection";
import PasswordSection from "@/components/settings/PasswordSection";
import TwoFactorSection from "@/components/settings/TwoFactorSection";
import SessionsSection from "@/components/settings/SessionsSection";
import BackupCodesSection from "@/components/settings/BackupCodesSection";
import ActivitySection from "@/components/settings/ActivitySection";
import DangerZoneSection from "@/components/settings/DangerZoneSection";

const sections = [
  {
    id: "account",
    label: "Account",
    icon: User,
    description: "Manage your personal profile information",
  },
  {
    id: "password",
    label: "Password",
    icon: Lock,
    description: "Update and secure your password",
  },
  {
    id: "security",
    label: "Security",
    icon: Shield,
    description: "Two-factor authentication & backup codes",
  },
  {
    id: "sessions",
    label: "Sessions",
    icon: Monitor,
    description: "Manage active sessions and devices",
  },
  {
    id: "activity",
    label: "Activity",
    icon: Activity,
    description: "Review recent account activity",
  },
  {
    id: "danger",
    label: "Danger Zone",
    icon: AlertTriangle,
    description: "Delete or permanently disable your account",
  },
];

export default function Settings() {
  const [active, setActive] = useState("account");

  const renderSection = () => {
    switch (active) {
      case "account":
        return <AccountSection />;
      case "password":
        return <PasswordSection />;
      case "security":
        return (
          <>
            <TwoFactorSection />
            <BackupCodesSection />
          </>
        );
      case "sessions":
        return <SessionsSection />;
      case "activity":
        return <ActivitySection />;
      case "danger":
        return <DangerZoneSection />;
      default:
        return null;
    }
  };

  const activeSection = sections.find((s) => s.id === active);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 to-slate-100">
      <Navbar />

      <main className="flex-1 container py-12 max-w-6xl">

        {/* 🔥 PREMIUM HEADER */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight">
            Settings
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage your account preferences and security settings.
          </p>
        </div>

        <div className="flex gap-10">

          {/* 🎯 SIDEBAR */}
          <div className="w-72 bg-white/70 backdrop-blur-xl border rounded-2xl shadow-sm p-5 space-y-2">

            {sections.map((section) => {
              const Icon = section.icon;
              const isActive = active === section.id;

              return (
                <button
                  key={section.id}
                  onClick={() => setActive(section.id)}
                  className={`w-full flex items-start gap-3 p-3 rounded-xl text-left transition-all duration-200 ${
                    isActive
                      ? "bg-primary text-white shadow-md"
                      : "hover:bg-muted"
                  }`}
                >
                  <Icon className="h-5 w-5 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium">
                      {section.label}
                    </div>
                    <div
                      className={`text-xs ${
                        isActive
                          ? "text-white/80"
                          : "text-muted-foreground"
                      }`}
                    >
                      {section.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* ✨ CONTENT AREA */}
          <div className="flex-1">

            {/* Section Title */}
            <div className="mb-6">
              <h2 className="text-2xl font-semibold">
                {activeSection?.label}
              </h2>
              <p className="text-muted-foreground text-sm mt-1">
                {activeSection?.description}
              </p>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="bg-white border rounded-2xl shadow-sm p-8"
              >
                {renderSection()}
              </motion.div>
            </AnimatePresence>

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}