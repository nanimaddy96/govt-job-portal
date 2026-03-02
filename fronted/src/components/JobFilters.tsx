import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

interface Filters {
  search: string;
  type: string;        // central | state
  stateId: string;
  categoryId: string;
  qualification: string;
}

interface Props {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export default function JobFilters({ filters, onChange }: Props) {
  const [showFilters, setShowFilters] = useState(false);

  const [states, setStates] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [qualifications, setQualifications] = useState<string[]>([]);

  const activeCount = [
    filters.type,
    filters.stateId,
    filters.categoryId,
    filters.qualification,
  ].filter(Boolean).length;

  // ===============================
  // LOAD STATES WHEN TYPE = STATE
  // ===============================
  useEffect(() => {
    if (filters.type === "state") {
      fetch(`${API}/api/states?level=state`)
        .then((res) => res.json())
        .then(setStates)
        .catch(console.error);
    }
  }, [filters.type]);

  // ===============================
  // LOAD CATEGORIES
  // ===============================
  useEffect(() => {
    if (!filters.type) return;

    // CENTRAL → get central categories
    if (filters.type === "central") {
      fetch(`${API}/api/categories?level=central`)
        .then((res) => res.json())
        .then(setCategories)
        .catch(console.error);
    }

    // STATE → get categories by state
    if (filters.type === "state" && filters.stateId) {
      fetch(`${API}/api/categories/by-state/${filters.stateId}`)
        .then((res) => res.json())
        .then(setCategories)
        .catch(console.error);
    }
  }, [filters.type, filters.stateId]);

  // ===============================
  // LOAD QUALIFICATIONS
  // ===============================
  useEffect(() => {
    if (!filters.type) return;

    fetch(`${API}/api/qualifications?level=${filters.type}`)
      .then((res) => res.json())
      .then(setQualifications)
      .catch(console.error);
  }, [filters.type]);

  // ===============================
  // RESET DEPENDENT FIELDS
  // ===============================
  useEffect(() => {
    onChange({
      ...filters,
      stateId: "",
      categoryId: "",
      qualification: "",
    });
  }, [filters.type]);

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search jobs..."
            value={filters.search}
            onChange={(e) =>
              onChange({ ...filters, search: e.target.value })
            }
            className="pl-10"
          />
        </div>

        <Button
          variant={activeCount > 0 ? "amber" : "outline"}
          onClick={() => setShowFilters(!showFilters)}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters {activeCount > 0 && `(${activeCount})`}
        </Button>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-1 gap-3 rounded-lg border bg-card p-4 md:grid-cols-3">

              {/* TYPE DROPDOWN */}
              <Select
                value={filters.type}
                onValueChange={(v) =>
                  onChange({ ...filters, type: v })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Central / State" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="central">Central</SelectItem>
                  <SelectItem value="state">State</SelectItem>
                </SelectContent>
              </Select>

              {/* STATE DROPDOWN */}
              {filters.type === "state" && (
                <Select
                  value={filters.stateId}
                  onValueChange={(v) =>
                    onChange({ ...filters, stateId: v })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select State" />
                  </SelectTrigger>
                  <SelectContent>
                    {states.map((s) => (
                      <SelectItem key={s.id} value={String(s.id)}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {/* CATEGORY */}
              <Select
                value={filters.categoryId}
                onValueChange={(v) =>
                  onChange({ ...filters, categoryId: v })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* QUALIFICATION */}
              <Select
                value={filters.qualification}
                onValueChange={(v) =>
                  onChange({ ...filters, qualification: v })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Qualification" />
                </SelectTrigger>
                <SelectContent>
                  {qualifications.map((q) => (
                    <SelectItem key={q} value={q}>
                      {q}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* CLEAR */}
              {activeCount > 0 && (
                <Button
                  variant="ghost"
                  onClick={() =>
                    onChange({
                      search: "",
                      type: "",
                      stateId: "",
                      categoryId: "",
                      qualification: "",
                    })
                  }
                >
                  <X className="h-4 w-4" /> Clear Filters
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}