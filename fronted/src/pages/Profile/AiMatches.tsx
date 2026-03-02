// src/pages/Profile/AiMatches.tsx

export default function AiMatches({ aiMatches }: any) {
  if (aiMatches.length === 0) return null;

  return (
    <div className="mt-16">
      <h2 className="text-xl font-semibold mb-6">
        🎯 Jobs Matching Your Profile
      </h2>

      <div className="grid md:grid-cols-2 gap-6">
        {aiMatches.map((job: any) => (
          <div
            key={job.id}
            className="bg-white border rounded-xl p-6 shadow-sm hover:shadow-md transition"
          >
            <h3 className="font-semibold text-lg">
              {job.title}
            </h3>
            <p className="text-sm text-muted-foreground">
              {job.organization}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              {job.state_name}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}