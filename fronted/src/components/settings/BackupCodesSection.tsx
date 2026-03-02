import { useState } from "react";
import { Button } from "@/components/ui/button";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function BackupCodesSection() {
  const token = localStorage.getItem("token");
  const [codes, setCodes] = useState<string[] | null>(null);

  const generateCodes = async () => {
    const res = await fetch(`${API}/api/auth/backup-codes`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    setCodes(data.backupCodes);
  };

  return (
    <section className="bg-card p-6 rounded-xl shadow-card border">
      <h2 className="text-xl font-semibold mb-4">
        Backup Recovery Codes
      </h2>

      <Button onClick={generateCodes}>
        Generate Backup Codes
      </Button>

      {codes && (
        <>
          <div className="grid grid-cols-2 gap-3 mt-4 font-mono text-sm">
            {codes.map((code, index) => (
              <div
                key={index}
                className="bg-muted p-2 rounded text-center"
              >
                {code}
              </div>
            ))}
          </div>

          <p className="text-xs text-red-500 mt-3">
            Save these codes securely. They will not be shown again.
          </p>
        </>
      )}
    </section>
  );
}