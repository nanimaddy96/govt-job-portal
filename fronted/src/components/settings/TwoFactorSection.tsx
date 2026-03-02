import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function TwoFactorSection() {
  const token = localStorage.getItem("token");
  const [profile, setProfile] = useState<any>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [code, setCode] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const res = await fetch(`${API}/api/auth/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setProfile(data);
  };

  const enable2FA = async () => {
    const res = await fetch(`${API}/api/auth/2fa/enable`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setQrCode(data.qrCode);
  };

  const verify2FA = async () => {
    await fetch(`${API}/api/auth/2fa/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ token: code }),
    });

    alert("2FA Enabled");
    setQrCode(null);
    fetchProfile();
  };

  const disable2FA = async () => {
    await fetch(`${API}/api/auth/2fa/disable`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });

    alert("2FA Disabled");
    fetchProfile();
  };

  if (!profile) return null;

  return (
    <section className="bg-card p-6 rounded-xl shadow-card border">
      <h2 className="text-xl font-semibold mb-4">
        Two-Factor Authentication
      </h2>

      {!profile.two_factor_enabled ? (
        <>
          <Button onClick={enable2FA}>Enable 2FA</Button>

          {qrCode && (
            <div className="mt-4 space-y-3">
              <img src={qrCode} className="w-40" />
              <input
                className="border p-2 rounded"
                placeholder="Enter 6-digit code"
                onChange={(e) => setCode(e.target.value)}
              />
              <Button onClick={verify2FA}>
                Verify & Activate
              </Button>
            </div>
          )}
        </>
      ) : (
        <Button variant="destructive" onClick={disable2FA}>
          Disable 2FA
        </Button>
      )}
    </section>
  );
}