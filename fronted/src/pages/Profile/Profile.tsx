// src/pages/Profile/Profile.tsx

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProfileHeader from "./ProfileHeader";
import ProfileTabs from "./ProfileTabs";
import PersonalTab from "./PersonalTab";
import EducationTab from "./EducationTab";
import ExperienceTab from "./ExperienceTab";
import DocumentsTab from "./DocumentsTab";
import AiMatches from "./AiMatches";
import ProfileSidebar from "./ProfileSidebar";
const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function Profile() {
  const token = localStorage.getItem("token");

  const [activeTab, setActiveTab] = useState("personal");
  const [verificationStatus, setVerificationStatus] = useState("PENDING");
  const [verifiedAt, setVerifiedAt] = useState<string | null>(null);
  const [verifiedBy, setVerifiedBy] = useState<string | null>(null);

  const [profile, setProfile] = useState<any>({});
  const [education, setEducation] = useState<any[]>([]);
  const [experience, setExperience] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any>(null);

  const [allJobs, setAllJobs] = useState<any[]>([]);
  const [aiMatches, setAiMatches] = useState<any[]>([]);

  // ===============================
  // FETCH PROFILE
  // ===============================
  useEffect(() => {
    fetchProfile();

    fetch(`${API}/api/jobs`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setAllJobs(data);
      });
  }, []);

  const fetchProfile = async () => {
    const res = await fetch(`${API}/api/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();

    setProfile(data.personal || {});
    setEducation(data.education || []);
    setExperience(data.experience || []);
    setDocuments(data.documents || null);
    setVerificationStatus(data.verification_status || "PENDING");
    setVerifiedAt(data.verified_at || null);
    setVerifiedBy(data.verified_by || null);
  };

  // ===============================
  // AI MATCH LOGIC
  // ===============================
  useEffect(() => {
    if (!profile.state || education.length === 0) {
      setAiMatches([]);
      return;
    }

    const stateLower = profile.state.toLowerCase().trim();
    const userQualifications = education.map((e) =>
      e.qualification?.toLowerCase().trim()
    );

    const matches = allJobs
      .filter((job) => {
        const jobState = job.state_name?.toLowerCase().trim();
        const jobQualification =
          job.qualification_required?.toLowerCase().trim();

        const stateMatch = jobState === stateLower;

        const qualificationMatch = userQualifications.some((q) =>
          jobQualification?.includes(q)
        );

        return stateMatch && qualificationMatch;
      })
      .slice(0, 3);

    setAiMatches(matches);
  }, [profile, education, allJobs]);

  return (
  <div className="min-h-screen flex flex-col bg-gradient-to-b from-muted/40 to-white">
    <Navbar />

    <main className="flex-1 container max-w-7xl py-12">

      <div className="grid lg:grid-cols-4 gap-10">

        {/* SIDEBAR */}
        <div className="lg:col-span-1">
          <ProfileSidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            profile={profile}
            verificationStatus={verificationStatus}
            education={education}
            experience={experience}
            documents={documents}
          />
        </div>

        {/* CONTENT AREA */}
        <div className="lg:col-span-3">

          {activeTab === "personal" && (
            <PersonalTab
              profile={profile}
              setProfile={setProfile}
              verificationStatus={verificationStatus}
              fetchProfile={fetchProfile}
            />
          )}

          {activeTab === "education" && (
            <EducationTab
              education={education}
              profile={profile}
              setProfile={setProfile}
              verificationStatus={verificationStatus}
              fetchProfile={fetchProfile}
            />
          )}

          {activeTab === "experience" && (
            <ExperienceTab
              experience={experience}
              profile={profile}
              setProfile={setProfile}
              verificationStatus={verificationStatus}
              fetchProfile={fetchProfile}
            />
          )}

          {activeTab === "documents" && (
            <DocumentsTab
              documents={documents}
              verificationStatus={verificationStatus}
              fetchProfile={fetchProfile}
            />
          )}

          <AiMatches aiMatches={aiMatches} />

        </div>

      </div>

    </main>

    <Footer />
  </div>
);
}