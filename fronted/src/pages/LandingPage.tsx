import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import StatsBar from "@/components/StatsBar";
import JobCard from "@/components/JobCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { MOCK_JOBS, CATEGORIES } from "@/data/mockData";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, Shield, Zap, Target, Brain } from "lucide-react";
import { motion } from "framer-motion";
import heroBg from "@/assets/hero-bg.png";
import { useEffect, useState } from "react";

const features = [
  { icon: Brain, title: "AI Recommendations", desc: "Personalized job matches based on your profile, activity, and preferences." },
  { icon: Target, title: "Smart Filtering", desc: "Filter by state, qualification, category, age — find exactly what you need." },
  { icon: Zap, title: "Real-time Alerts", desc: "Get notified before deadlines pass. Never miss an opportunity." },
  { icon: Shield, title: "Verified Listings", desc: "Every job verified from official government sources." },
];

export default function LandingPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Reactive login detection
  useEffect(() => {
    const checkAuth = () => {
      setIsLoggedIn(!!localStorage.getItem("token"));
    };

    checkAuth(); // initial check

    window.addEventListener("storage", checkAuth); // if token changes in other tabs
    return () => window.removeEventListener("storage", checkAuth);
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden gradient-hero">
        <div
          className="absolute inset-0 opacity-20 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroBg})` }}
        />
        <div className="relative container py-20 md:py-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <Badge variant="accent" className="mb-4 text-sm px-3 py-1">
              <Sparkles className="mr-1 h-3.5 w-3.5" /> AI-Powered Job Matching
            </Badge>

            <h1 className="font-display text-4xl font-bold leading-tight text-primary-foreground md:text-6xl">
              Your Dream <span className="text-gradient">Govt Job</span> Awaits
            </h1>

            <p className="mt-4 text-lg text-primary-foreground/70 md:text-xl">
              India's smartest government job platform. AI-driven recommendations, real-time alerts, and 12,000+ verified opportunities.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/explore">
                <Button variant="hero" size="xl">
                  Explore Jobs <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>

              {!isLoggedIn && (
                <Link to="/login">
                  <Button
                    size="xl"
                    className="border-white text-white hover:bg-white hover:text-primary"
                  >
                    Create Account
                  </Button>
                </Link>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="container -mt-8 relative z-10">
        <StatsBar />
      </section>

      {/* Features */}
      <section className="container py-20">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl font-bold">Why Job Basket?</h2>
          <p className="mt-2 text-muted-foreground">
            Intelligent tools that give you an unfair advantage
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="rounded-xl border border-border bg-card p-6 shadow-card text-center"
            >
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
                <f.icon className="h-6 w-6 text-accent" />
              </div>
              <h3 className="font-display text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="bg-muted/50 py-16">
        <div className="container">
          <h2 className="font-display text-2xl font-bold mb-6">
            Browse by Category
          </h2>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <Link key={cat} to={`/explore?category=${cat}`}>
                <Badge
                  variant="outline"
                  className="px-4 py-2 text-sm cursor-pointer hover:bg-card transition-colors"
                >
                  {cat}
                </Badge>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Jobs */}
      <section className="container py-20">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-display text-2xl font-bold">
            Latest Opportunities
          </h2>
          <Link to="/explore">
            <Button variant="ghost">
              View All <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {MOCK_JOBS.slice(0, 3).map((job, i) => (
            <JobCard key={job.id} job={job} index={i} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="gradient-hero py-16">
        <div className="container text-center">
          <h2 className="font-display text-3xl font-bold text-primary-foreground">
            Ready to find your perfect government job?
          </h2>
          <p className="mt-3 text-primary-foreground/70">
            Join 2.4 lakh+ aspirants using AI-powered recommendations
          </p>

          {!isLoggedIn && (
            <Link to="/login">
              <Button
                size="xl"
                className="mt-6 border-white text-white hover:bg-white hover:text-primary"
              >
                Create Account
              </Button>
            </Link>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}