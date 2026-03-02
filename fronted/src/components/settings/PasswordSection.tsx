import { useState } from "react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function PasswordSection() {
  const token = localStorage.getItem("token");

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const getStrengthScore = (password: string) => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  };

  const strengthScore = getStrengthScore(passwordData.newPassword);

  const strengthColor =
    strengthScore <= 1
      ? "bg-red-500"
      : strengthScore === 2
      ? "bg-yellow-500"
      : strengthScore === 3
      ? "bg-blue-500"
      : "bg-green-600";

  const changePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    await fetch(`${API}/api/auth/change-password`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      }),
    });

    alert("Password updated successfully");
  };

  return (
    <section className="bg-card p-6 rounded-xl shadow-card border">
      <h2 className="text-xl font-semibold mb-4">Change Password</h2>

      <input
        type="password"
        className="border p-3 rounded-lg w-full mb-3"
        placeholder="Current Password"
        onChange={(e) =>
          setPasswordData({
            ...passwordData,
            currentPassword: e.target.value,
          })
        }
      />

      <input
        type="password"
        className="border p-3 rounded-lg w-full mb-2"
        placeholder="New Password"
        onChange={(e) =>
          setPasswordData({
            ...passwordData,
            newPassword: e.target.value,
          })
        }
      />

      <div className="h-2 bg-gray-200 rounded mb-2">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${strengthScore * 25}%` }}
          className={`h-2 rounded ${strengthColor}`}
        />
      </div>

      <input
        type="password"
        className="border p-3 rounded-lg w-full"
        placeholder="Confirm Password"
        onChange={(e) =>
          setPasswordData({
            ...passwordData,
            confirmPassword: e.target.value,
          })
        }
      />

      <Button className="mt-4" onClick={changePassword}>
        Update Password
      </Button>
    </section>
  );
}