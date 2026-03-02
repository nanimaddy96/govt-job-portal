// src/pages/Profile/DocumentsTab.tsx

import { useState } from "react";
import { Button } from "@/components/ui/button";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function DocumentsTab({
  documents,
  verificationStatus,
  fetchProfile,
}: any) {
  const token = localStorage.getItem("token");
  const [docFiles, setDocFiles] = useState<any>({});

  return (
    <div className="bg-white rounded-2xl border shadow-sm p-8">
      <h2 className="text-xl font-semibold mb-6">
        Government Documents
      </h2>

      <div className="grid md:grid-cols-2 gap-6">

        {[
          { key: "aadhaar_doc", label: "Aadhaar Card *" },
          { key: "caste_certificate", label: "Caste Certificate" },
          { key: "disability_certificate", label: "Disability Certificate" },
          { key: "signature", label: "Digital Signature *" },
        ].map((doc) => (
          <div key={doc.key} className="border rounded-xl p-4">
            <p className="font-medium mb-2">{doc.label}</p>

            {documents?.[doc.key] ? (
              <a
                href={`${API}/${documents[doc.key]}`}
                target="_blank"
                className="text-blue-600 text-sm underline"
              >
                View Uploaded
              </a>
            ) : (
              <p className="text-xs text-red-500 mb-2">
                Not Uploaded
              </p>
            )}

            <input
              type="file"
              className="mt-2 text-sm"
              disabled={verificationStatus === "VERIFIED"}
              onChange={(e) =>
                setDocFiles({
                  ...docFiles,
                  [doc.key]: e.target.files?.[0],
                })
              }
            />
          </div>
        ))}
      </div>

      <Button
        className="mt-6"
        disabled={verificationStatus === "VERIFIED"}
        onClick={async () => {
          if (!docFiles.aadhaar_doc && !documents?.aadhaar_doc) {
            alert("Aadhaar Card is mandatory");
            return;
          }

          if (!docFiles.signature && !documents?.signature) {
            alert("Signature is mandatory");
            return;
          }

          const formData = new FormData();
          Object.keys(docFiles).forEach((key) => {
            formData.append(key, docFiles[key]);
          });

          await fetch(`${API}/api/profile/upload-documents`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: formData,
          });

          alert("Documents Uploaded");
          fetchProfile();
        }}
      >
        {verificationStatus === "VERIFIED"
          ? "Documents Locked"
          : "Save Documents"}
      </Button>
    </div>
  );
}