// src/pages/Profile/EducationTab.tsx

import { Button } from "@/components/ui/button";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function EducationTab({
  education,
  profile,
  setProfile,
  verificationStatus,
  fetchProfile,
}: any) {
  const token = localStorage.getItem("token");

  return (
    <div className="space-y-8">

      {/* Add Education */}
      <div className="bg-white rounded-2xl border shadow-sm p-8">
        <h2 className="text-xl font-semibold mb-6">
          Add Education
        </h2>

        <div className="grid md:grid-cols-2 gap-6">
          <input
            placeholder="Qualification *"
            className="border rounded-xl p-3"
            value={profile.newQualification || ""}
            onChange={(e) =>
              setProfile({
                ...profile,
                newQualification: e.target.value,
              })
            }
          />

          <input
            placeholder="Board / University *"
            className="border rounded-xl p-3"
            value={profile.newUniversity || ""}
            onChange={(e) =>
              setProfile({
                ...profile,
                newUniversity: e.target.value,
              })
            }
          />

          <input
            type="number"
            placeholder="Year of Passing *"
            className="border rounded-xl p-3"
            value={profile.newYear || ""}
            onChange={(e) =>
              setProfile({
                ...profile,
                newYear: e.target.value,
              })
            }
          />

          <input
            placeholder="Percentage"
            className="border rounded-xl p-3"
            value={profile.newPercentage || ""}
            onChange={(e) =>
              setProfile({
                ...profile,
                newPercentage: e.target.value,
              })
            }
          />
        </div>

        <Button
          className="mt-6"
          disabled={verificationStatus === "VERIFIED"}
          onClick={async () => {
            if (
              !profile.newQualification ||
              !profile.newUniversity ||
              !profile.newYear
            ) {
              alert("Qualification, University and Year are mandatory");
              return;
            }

            await fetch(`${API}/api/profile/education`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                qualification: profile.newQualification,
                board_university: profile.newUniversity,
                year_of_passing: profile.newYear,
                percentage: profile.newPercentage,
              }),
            });

            fetchProfile();
          }}
        >
          Add Education
        </Button>
      </div>

      {/* List */}
      <div className="space-y-4">
        {education.map((edu: any) => (
          <div
            key={edu.id}
            className="bg-white rounded-xl border p-6 flex justify-between items-center"
          >
            <div>
              <p className="font-semibold">
                {edu.qualification}
              </p>
              <p className="text-sm text-muted-foreground">
                {edu.board_university}
              </p>
              <p className="text-sm text-muted-foreground">
                {edu.year_of_passing}
              </p>
            </div>

            <Button
              variant="destructive"
              size="sm"
              disabled={verificationStatus === "VERIFIED"}
              onClick={async () => {
                await fetch(
                  `${API}/api/profile/education/${edu.id}`,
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