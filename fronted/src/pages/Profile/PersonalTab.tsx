// src/pages/Profile/PersonalTab.tsx

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function PersonalTab({
  profile,
  setProfile,
  verificationStatus,
  fetchProfile,
}: any) {
  const token = localStorage.getItem("token");

  const [editMode, setEditMode] = useState(false);
  const [tempProfile, setTempProfile] = useState<any>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
  if (profile) {
    setTempProfile(profile);
  }
}, [profile]);

  const calculateAge = (dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let years = today.getFullYear() - birthDate.getFullYear();

    if (
      today.getMonth() < birthDate.getMonth() ||
      (today.getMonth() === birthDate.getMonth() &&
        today.getDate() < birthDate.getDate())
    ) {
      years--;
    }

    return years;
  };

  const handleSave = async () => {
    if (
      !tempProfile.father_name ||
      !tempProfile.dob ||
      !tempProfile.gender ||
      !tempProfile.aadhaar_number
    ) {
      alert("Father Name, DOB and Gender are mandatory");
      return;
    }

    setLoading(true);

    await fetch(`${API}/api/profile/personal`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(tempProfile),
    });

    setProfile(tempProfile);
    setEditMode(false);
    setLoading(false);
    fetchProfile();
  };

  const handleCancel = () => {
    setTempProfile(profile);
    setEditMode(false);
  };

  const isLocked = verificationStatus === "VERIFIED";

  return (
    <div className="bg-white rounded-2xl border shadow-sm p-8">

      {/* Header Row */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">
          Personal Information
        </h2>

        {!isLocked && !editMode && (
          <Button
            variant="outline"
            onClick={() => setEditMode(true)}
          >
            Edit Profile
          </Button>
        )}
      </div>

      {isLocked && (
        <p className="text-sm text-green-600 mb-4">
          Your profile is verified. Editing is disabled.
        </p>
      )}

      <div className="grid md:grid-cols-2 gap-6">

        {[
          { key: "father_name", label: "Father Name *" },
          { key: "mother_name", label: "Mother Name" },
          { key: "category", label: "Category" },
          { key: "aadhaar_number", label: "Aadhaar Number *" },
          { key: "state", label: "State" },
          { key: "district", label: "District" },
          { key: "pincode", label: "Pincode" },
        ].map((field) => (
          <div key={field.key}>
            <label className="text-sm font-medium mb-1 block">
              {field.label}
            </label>
            <input
              className="w-full border rounded-xl p-3 bg-muted/30 disabled:bg-gray-100"
              value={tempProfile[field.key] || ""}
              disabled={!editMode || isLocked}
              onChange={(e) =>
                setTempProfile({
                  ...tempProfile,
                  [field.key]: e.target.value,
                })
              }
            />
          </div>
        ))}

        {/* DOB */}
        <div>
          <label className="text-sm font-medium mb-1 block">
            Date of Birth *
          </label>
          <input
            type="date"
            className="w-full border rounded-xl p-3 bg-muted/30 disabled:bg-gray-100"
            value={
  tempProfile.dob
    ? tempProfile.dob.split("T")[0]
    : ""
}
            disabled={!editMode || isLocked}
            onChange={(e) =>
              setTempProfile({
                ...tempProfile,
                dob: e.target.value,
              })
            }
          />
        </div>

        {/* Gender */}
        <div>
          <label className="text-sm font-medium mb-1 block">
            Gender *
          </label>
          <select
            className="w-full border rounded-xl p-3 bg-muted/30 disabled:bg-gray-100"
            value={tempProfile.gender || ""}
            disabled={!editMode || isLocked}
            onChange={(e) =>
              setTempProfile({
                ...tempProfile,
                gender: e.target.value,
              })
            }
          >
            <option value="">Select Gender</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>
        </div>

        {/* Address */}
        <div className="md:col-span-2">
          <label className="text-sm font-medium mb-1 block">
            Address
          </label>
          <textarea
            className="w-full border rounded-xl p-3 bg-muted/30 disabled:bg-gray-100"
            value={tempProfile.address || ""}
            disabled={!editMode || isLocked}
            onChange={(e) =>
              setTempProfile({
                ...tempProfile,
                address: e.target.value,
              })
            }
          />
        </div>
      </div>

      {/* Age */}
      {tempProfile.dob && (
        <p className="text-sm text-muted-foreground mt-4">
          Age: {calculateAge(tempProfile.dob)} years
        </p>
      )}

      {/* Save + Cancel Buttons */}
      {editMode && !isLocked && (
        <div className="mt-6 flex gap-4">
          <Button onClick={handleSave} disabled={loading}>
            Save Changes
          </Button>

          <Button
            variant="outline"
            onClick={handleCancel}
          >
            Cancel
          </Button>
        </div>
      )}
    </div>
  );
}