import { useState } from "react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function DangerZoneSection() {
  const token = localStorage.getItem("token");
  const [showModal, setShowModal] = useState(false);
  const [password, setPassword] = useState("");

  const deleteAccount = async () => {
    await fetch(`${API}/api/auth/settings/delete-account`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ password }),
    });

    alert("Account deleted");
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  return (
    <section className="bg-red-50 border border-red-200 p-6 rounded-xl">
      <h2 className="text-xl font-semibold text-red-600 mb-4">
        Danger Zone
      </h2>

      <Button
        variant="destructive"
        onClick={() => setShowModal(true)}
      >
        Delete Account
      </Button>

      <AnimatePresence>
        {showModal && (
          <motion.div
            className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="bg-card p-6 rounded-xl w-full max-w-md">
              <h3 className="font-semibold mb-3 text-red-600">
                Confirm Account Deletion
              </h3>

              <input
                type="password"
                placeholder="Enter your password"
                className="border p-3 rounded-lg w-full mb-4"
                onChange={(e) => setPassword(e.target.value)}
              />

              <div className="flex justify-end gap-3">
                <Button
                  variant="ghost"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={deleteAccount}
                >
                  Delete
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}