import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Shield,
  Banknote,
  TrainFront,
  BookOpen,
  Award,
  Factory,
  GraduationCap,
  Wrench,
  MoreHorizontal,
} from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export default function CategoriesPage() {
  const { level, stateName } = useParams();

  const [categories, setCategories] = useState<any[]>([]);
  const [stateId, setStateId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const categoryIcons: Record<string, any> = {
    Defence: Shield,
    Banking: Banknote,
    Railway: TrainFront,
    UPSC: BookOpen,
    SSC: Award,
    PSU: Factory,
    Teaching: GraduationCap,
    Engineering: Wrench,
  };

  // ✅ Single initialization effect (Professional)
  useEffect(() => {
    const initialize = async () => {
      try {
        let id: number;

        // 🔹 Central
        if (level === "central") {
          id = 1; // Central Government ID
        }
        // 🔹 State
        else {
          const res = await fetch(
            `http://localhost:5000/api/states/by-name/${encodeURIComponent(
              stateName || ""
            )}`
          );

          const data = await res.json();
          id = data.id;
        }

        setStateId(id);

        // 🔹 Fetch categories
        const res2 = await fetch(
          `http://localhost:5000/api/jobs/categories/${id}`
        );

        const categoriesData = await res2.json();
        setCategories(categoriesData);
      } catch (err) {
        console.error("Initialization error:", err);
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, [level, stateName]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 container py-8">
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">Home</BreadcrumbLink>
            </BreadcrumbItem>

            <BreadcrumbSeparator />

            <BreadcrumbItem>
              <BreadcrumbLink href="/government-selection">
                Government
              </BreadcrumbLink>
            </BreadcrumbItem>

            <BreadcrumbSeparator />

            {level === "state" && stateName && (
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/state/select">
                    {stateName}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </>
            )}

            <BreadcrumbItem>
              <BreadcrumbPage>Categories</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="text-center mb-10">
          <h1 className="font-display text-3xl md:text-4xl font-bold">
            {level === "central" ? "Central Government" : stateName} — Job Categories
          </h1>

          <p className="mt-2 text-muted-foreground">
            Select a category to browse jobs
          </p>
        </div>

        {loading ? (
          <div className="text-center py-10">Loading categories...</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {categories.map((cat: any, i: number) => {
              const Icon = categoryIcons[cat.name] || MoreHorizontal;

              return (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    to={
                      level === "central"
                        ? `/jobs/central/${cat.id}`
                        : `/jobs/state/${stateId}/${cat.id}`
                    }
                  >
                    <Card className="group cursor-pointer border border-border hover:border-accent hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1">
                      <CardContent className="p-6 flex flex-col items-center text-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10 group-hover:bg-accent/20 transition-colors">
                          <Icon className="h-6 w-6 text-accent" />
                        </div>

                        <span className="font-display font-semibold text-sm">
                          {cat.name}
                        </span>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}