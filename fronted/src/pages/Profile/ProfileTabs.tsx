// src/pages/Profile/ProfileTabs.tsx

export default function ProfileTabs({ activeTab, setActiveTab }: any) {
  const tabs = ["personal", "education", "experience", "documents"];

  return (
    <div className="flex gap-4 mb-8">
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => setActiveTab(tab)}
          className={`px-5 py-2 rounded-full capitalize transition ${
            activeTab === tab
              ? "bg-primary text-white shadow"
              : "bg-muted hover:bg-muted/70"
          }`}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}