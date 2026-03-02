// src/pages/Profile/ProfileSidebar.tsx

import { motion } from "framer-motion";

export default function ProfileSidebar({
  activeTab,
  setActiveTab,
  profile,
  verificationStatus,
  education,
  experience,
  documents,
}: any) {

  const calculateCompletion = () => {
  if (!profile) return 0;

  const requiredFields = [
    "father_name",
    "dob",
    "gender",
    "category",
    "state",
    "district",
    "pincode",
    "address",
  ];

  let filled = requiredFields.filter(
    (field) => profile[field] && profile[field].toString().trim() !== ""
  ).length;

  let extra = 0;

  if (education.length > 0) extra++;
  if (experience.length > 0) extra++;
  if (documents?.aadhaar_doc) extra++;
  if (documents?.signature) extra++;

  const total = requiredFields.length + 4;

  return Math.round((filled + extra) / total * 100);
};

  const completion = calculateCompletion();

  const tabs = [
    { key: "personal", label: "Personal Info" },
    { key: "education", label: "Education" },
    { key: "experience", label: "Experience" },
    { key: "documents", label: "Documents" },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border p-6 sticky top-24">

      {/* Profile Header */}
      <div className="text-center mb-6">

        <div className="h-20 w-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center text-2xl font-bold text-primary">
          {profile.father_name
            ? profile.father_name.charAt(0)
            : "U"}
        </div>

        <h3 className="mt-3 font-semibold text-lg">
          {profile.father_name || "User"}
        </h3>

        {verificationStatus === "VERIFIED" && (
          <span className="text-xs px-3 py-1 bg-green-100 text-green-700 rounded-full">
            ✔ Verified
          </span>
        )}

        {verificationStatus === "PENDING" && (
          <span className="text-xs px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full">
            ⏳ Pending
          </span>
        )}

      </div>

      {/* Completion */}
      <div className="mb-6">
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className="h-2 bg-gradient-to-r from-green-400 to-green-600"
            initial={{ width: 0 }}
            animate={{ width: `${completion}%` }}
          />
        </div>
        <p className="text-xs mt-2 text-muted-foreground text-center">
          Profile Completion {completion}%
        </p>
      </div>

      {/* Navigation */}
      <div className="space-y-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`w-full text-left px-4 py-2 rounded-xl transition ${
              activeTab === tab.key
                ? "bg-primary text-white"
                : "hover:bg-muted"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

    </div>
  );
}