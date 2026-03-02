import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function AccountSection() {
  const token = localStorage.getItem("token");
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch(`${API}/api/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setProfile(data);
    } catch (err) {
      console.error("Profile fetch error:", err);
    }
  };

  const updateAccount = async () => {
    try {
      setLoading(true);

      await fetch(`${API}/api/auth/settings/account`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          full_name: profile.full_name,
          phone: profile.phone,
        }),
      });

      alert("✅ Account updated successfully");
    } catch (err) {
      console.error("Update error:", err);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (!profile) return null;

  return (
    <section className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
      
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-slate-800">
          Account Settings
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Manage your personal profile information.
        </p>
      </div>

      {/* Form */}
      <div className="grid md:grid-cols-2 gap-6">

        {/* Full Name */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-slate-600">
            Full Name
          </label>
          <input
            type="text"
            className="border border-slate-300 focus:border-primary focus:ring-1 focus:ring-primary rounded-lg px-4 py-3 outline-none transition"
            value={profile.full_name || ""}
            onChange={(e) =>
              setProfile({ ...profile, full_name: e.target.value })
            }
          />
        </div>

        {/* Email (Read-only Recommended) */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-slate-600">
            Email Address
          </label>
          <input
            type="email"
            disabled
            className="bg-slate-100 border border-slate-200 rounded-lg px-4 py-3 text-slate-500 cursor-not-allowed"
            value={profile.email || ""}
          />
          <span className="text-xs text-slate-400">
            Email cannot be changed.
          </span>
        </div>

        {/* Phone */}
        <div className="flex flex-col gap-2 md:col-span-2">
          <label className="text-sm font-medium text-slate-600">
            Phone Number
          </label>
          <input
            type="text"
            className="border border-slate-300 focus:border-primary focus:ring-1 focus:ring-primary rounded-lg px-4 py-3 outline-none transition"
            value={profile.phone || ""}
            onChange={(e) =>
              setProfile({ ...profile, phone: e.target.value })
            }
          />
        </div>

      </div>

      {/* Button */}
      <div className="mt-8">
        <Button
          onClick={updateAccount}
          disabled={loading}
          className="px-6 py-3 text-sm font-medium rounded-lg"
        >
          {loading ? "Saving..." : "Save Changes"}
        </Button>
      </div>

    </section>
  );
}