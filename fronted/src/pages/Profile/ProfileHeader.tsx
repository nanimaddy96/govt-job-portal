// src/pages/Profile/ProfileHeader.tsx

import { motion } from "framer-motion";

export default function ProfileHeader({
  verificationStatus,
  verifiedAt,
  verifiedBy,
  profile,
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

  return (
    <div className="bg-white rounded-2xl shadow-sm border p-8 mb-10">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold">My Profile</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage your government profile
          </p>
        </div>

        {verificationStatus === "VERIFIED" && (
          <span className="px-4 py-2 text-sm bg-green-100 text-green-700 rounded-full font-medium">
            ✔ Verified
          </span>
        )}

        {verificationStatus === "PENDING" && (
          <span className="px-4 py-2 text-sm bg-yellow-100 text-yellow-700 rounded-full font-medium">
            ⏳ Pending
          </span>
        )}

        {verificationStatus === "REJECTED" && (
          <span className="px-4 py-2 text-sm bg-red-100 text-red-700 rounded-full font-medium">
            ✖ Rejected
          </span>
        )}
      </div>

      {verificationStatus === "VERIFIED" && verifiedAt && (
        <p className="text-sm text-green-700 mt-2">
          Verified on {new Date(verifiedAt).toLocaleDateString()}
          {verifiedBy && <> by {verifiedBy}</>}
        </p>
      )}

      <div className="mt-6">
        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className="h-3 bg-gradient-to-r from-green-400 to-green-600"
            initial={{ width: 0 }}
            animate={{ width: `${completion}%` }}
            transition={{ duration: 0.6 }}
          />
        </div>
        <p className="text-sm mt-2 text-muted-foreground">
          Profile Completion: {completion}%
        </p>
      </div>
    </div>
  );
}