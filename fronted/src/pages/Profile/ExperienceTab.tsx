// src/pages/Profile/ExperienceTab.tsx

import { Button } from "@/components/ui/button";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function ExperienceTab({
  experience,
  profile,
  setProfile,
  verificationStatus,
  fetchProfile,
}: any) {
  const token = localStorage.getItem("token");

  return (
    <div className="space-y-8">

      {/* Add Experience */}
      <div className="bg-white rounded-2xl border shadow-sm p-8">
        <h2 className="text-xl font-semibold mb-6">
          Add Experience
        </h2>

        <div className="grid md:grid-cols-2 gap-6">
          <input
            placeholder="Organization *"
            className="border rounded-xl p-3"
            value={profile.newOrg || ""}
            onChange={(e) =>
              setProfile({ ...profile, newOrg: e.target.value })
            }
          />

          <input
            placeholder="Role *"
            className="border rounded-xl p-3"
            value={profile.newRole || ""}
            onChange={(e) =>
              setProfile({ ...profile, newRole: e.target.value })
            }
          />

          <input
            type="date"
            className="border rounded-xl p-3"
            value={profile.newStart || ""}
            onChange={(e) =>
              setProfile({ ...profile, newStart: e.target.value })
            }
          />

          <input
            type="date"
            className="border rounded-xl p-3"
            value={profile.newEnd || ""}
            onChange={(e) =>
              setProfile({ ...profile, newEnd: e.target.value })
            }
          />

          <textarea
            placeholder="Description"
            className="border rounded-xl p-3 md:col-span-2"
            value={profile.newDesc || ""}
            onChange={(e) =>
              setProfile({ ...profile, newDesc: e.target.value })
            }
          />
        </div>

        <Button
          className="mt-6"
          disabled={verificationStatus === "VERIFIED"}
          onClick={async () => {
            if (!profile.newOrg || !profile.newRole || !profile.newStart) {
              alert("Organization, Role and Start Date are mandatory");
              return;
            }

            await fetch(`${API}/api/profile/experience`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                organization: profile.newOrg,
                role: profile.newRole,
                start_date: profile.newStart,
                end_date: profile.newEnd,
                description: profile.newDesc,
              }),
            });

            fetchProfile();
          }}
        >
          Add Experience
        </Button>
      </div>

      {/* Experience List */}
      <div className="space-y-4">
        {experience.map((exp: any) => (
          <div
            key={exp.id}
            className="bg-white rounded-xl border p-6 flex justify-between items-center"
          >
            <div>
              <p className="font-semibold">{exp.organization}</p>
              <p className="text-sm text-muted-foreground">{exp.role}</p>
              <p className="text-sm text-muted-foreground">
                {exp.start_date} - {exp.end_date || "Present"}
              </p>
            </div>

            <Button
              variant="destructive"
              size="sm"
              disabled={verificationStatus === "VERIFIED"}
              onClick={async () => {
                await fetch(
                  `${API}/api/profile/experience/${exp.id}`,
                  {
                    method: "DELETE",
                    headers: {
                      Authorization: `Bearer ${token}`,
                    },
                  }
                );
                fetchProfile();
              }}
            >
              Delete
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}