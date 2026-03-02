import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Briefcase, Mail, Lock, User, ArrowRight } from "lucide-react";
import { useState, useEffect } from "react";import { motion } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function LoginPage() {
  const navigate = useNavigate();
const location = useLocation();

useEffect(() => {
  const params = new URLSearchParams(location.search);
  const mode = params.get("mode");

  if (mode === "register") {
    setIsLogin(false);
  } else {
    setIsLogin(true);
  }
}, [location.search]);
  const [isLogin, setIsLogin] = useState(true);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLogin && fullName.trim() === "") {
    alert("Full Name is required");
    return;
  }
    try {
      const url = isLogin
        ? `${API}/api/auth/login`
        : `${API}/api/auth/register`;

      console.log("API Base URL:", API);
      console.log("Final Request URL:", url);

      const body = isLogin
        ? { email, password }
        : { full_name: fullName, email, password };

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      console.log("Response Status:", res.status);

      const data = await res.json();
      console.log("Response Data:", data);
      console.log("Is OK?", res.ok);
console.log("Access Token:", data.accessToken);

      if (!res.ok) {
        alert(data.message || "Server Error");
        return;
      }

      if (isLogin) {
        localStorage.setItem("token", data.accessToken);
        alert("Login successful");
        navigate("/government-selection");

      } else {
        alert("Registration successful. Please login.");
        setIsLogin(true);
      }
    } catch (err) {
      console.error("Fetch Error:", err);
      alert("Network error - Check backend or CORS");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center py-12 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl gradient-hero">
              <Briefcase className="h-7 w-7 text-primary-foreground" />
            </div>
            <h1 className="font-display text-2xl font-bold">
              {isLogin ? "Welcome back" : "Create your account"}
            </h1>
            <p className="mt-1 text-muted-foreground">
              {isLogin
                ? "Sign in to your Job Basket account"
                : "Start your government job journey"}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-card">
            <form className="space-y-4" onSubmit={handleSubmit}>
              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="name"
                      placeholder="Enter your name"
                      className="pl-10"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    className="pl-10"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="pl-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <Button type="submit" variant="amber" size="lg" className="w-full">
                {isLogin ? "Sign In" : "Create Account"}{" "}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="mt-6 text-center text-sm text-muted-foreground">
              {isLogin
                ? "Don't have an account?"
                : "Already have an account?"}{" "}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="font-semibold text-accent hover:underline"
              >
                {isLogin ? "Sign up" : "Sign in"}
              </button>
            </div>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}
