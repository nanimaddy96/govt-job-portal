import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const AdminAddJob = () => {
  const navigate = useNavigate();

  const [states, setStates] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    department: "",
    organization: "",
    state: "", // state_id
    qualification_required: "",
    age_min: "",
    age_max: "",
    category: "", // category_id
    level: "central",
    vacancies: "",
    salary_range: "",
    last_date: "",
    description: "",
    apply_link: "",
  });

  // ================= FETCH STATES =================
  useEffect(() => {
    fetch(`${API}/api/jobs/states`)
      .then(res => res.json())
      .then(data => setStates(data))
      .catch(err => console.error(err));
  }, []);

  // ================= FETCH CATEGORIES =================
  useEffect(() => {
    if (!formData.state) return;

    fetch(`${API}/api/jobs/categories/${formData.state}`)
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(err => console.error(err));
  }, [formData.state]);

  // ================= HANDLE CHANGE =================
  const handleChange = (e: any) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));

    // Auto detect level based on selected state
    if (name === "state") {
      const selectedState = states.find((s) => s.id == value);
      if (selectedState) {
        setFormData(prev => ({
          ...prev,
          state: value,
          level: selectedState.level,
        }));
      }
    }
  };

  // ================= HANDLE SUBMIT =================
  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);

    const token = localStorage.getItem("token");

    const payload = {
      ...formData,
      age_min: formData.age_min ? parseInt(formData.age_min) : null,
      age_max: formData.age_max ? parseInt(formData.age_max) : null,
      vacancies: formData.vacancies ? parseInt(formData.vacancies) : null,
      status: "PENDING",
    };

    try {
      const res = await fetch(`${API}/api/jobs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        alert(data.message || "Job submitted successfully!");
        navigate("/dashboard?tab=jobs");
      } else {
        alert(data.message || "Something went wrong");
      }

    } catch (err) {
      alert("Server error");
    }

    setLoading(false);
  };

  return (
    <div className="max-w-4xl bg-white p-8 rounded-xl shadow">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">➕ Add New Job</h2>
        <Button variant="secondary" onClick={() => navigate("/dashboard?tab=jobs")}>
          ← Back to Jobs
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <input name="title" placeholder="Title" value={formData.title} onChange={handleChange} required className="border p-2 rounded" />

        <input name="department" placeholder="Department" value={formData.department} onChange={handleChange} className="border p-2 rounded" />

        <input name="organization" placeholder="Organization" value={formData.organization} onChange={handleChange} required className="border p-2 rounded" />

        {/* STATE DROPDOWN */}
        <select
          name="state"
          value={formData.state}
          onChange={handleChange}
          required
          className="border p-2 rounded"
        >
          <option value="">Select State</option>
          {states.map((state) => (
            <option key={state.id} value={state.id}>
              {state.name}
            </option>
          ))}
        </select>

        <input name="qualification_required" placeholder="Qualification Required" value={formData.qualification_required} onChange={handleChange} className="border p-2 rounded" />

        <input type="number" name="age_min" placeholder="Min Age" value={formData.age_min} onChange={handleChange} className="border p-2 rounded" />

        <input type="number" name="age_max" placeholder="Max Age" value={formData.age_max} onChange={handleChange} className="border p-2 rounded" />

        {/* CATEGORY DROPDOWN */}
        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          required
          className="border p-2 rounded"
        >
          <option value="">Select Category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <input type="number" name="vacancies" placeholder="Vacancies" value={formData.vacancies} onChange={handleChange} className="border p-2 rounded" />

        <input name="salary_range" placeholder="Salary Range (₹30,000 – ₹50,000)" value={formData.salary_range} onChange={handleChange} className="border p-2 rounded" />

        <input type="date" name="last_date" value={formData.last_date} onChange={handleChange} className="border p-2 rounded" />

        <textarea name="description" placeholder="Job Description" value={formData.description} onChange={handleChange} className="border p-2 rounded md:col-span-2" rows={4} />

        <input name="apply_link" placeholder="Official Apply Link" value={formData.apply_link} onChange={handleChange} className="border p-2 rounded md:col-span-2" />

        <div className="md:col-span-2 mt-4">
          <Button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit for Approval"}
          </Button>
        </div>

      </form>
    </div>
  );
};

export default AdminAddJob;