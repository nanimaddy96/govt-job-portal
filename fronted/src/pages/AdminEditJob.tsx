import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useNavigate, useSearchParams } from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const AdminEditJob = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get("id");

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    department: "",
    organization: "",
    qualification_required: "",
    age_min: "",
    age_max: "",
    vacancies: "",
    salary_range: "",
    last_date: "",
    description: "",
    apply_link: "",
  });

  // ================= FETCH JOB DETAILS =================
  useEffect(() => {
    if (!jobId) return;

    fetch(`${API}/api/jobs/${jobId}`)
      .then(res => res.json())
      .then(data => {
        setFormData({
          title: data.title || "",
          department: data.department || "",
          organization: data.organization || "",
          qualification_required: data.qualification_required || "",
          age_min: data.age_min || "",
          age_max: data.age_max || "",
          vacancies: data.vacancies || "",
          salary_range: data.salary_range || "",
          last_date: data.last_date?.split("T")[0] || "",
          description: data.description || "",
          apply_link: data.apply_link || "",
        });
      })
      .catch(err => console.error(err));
  }, [jobId]);

  // ================= HANDLE CHANGE =================
  const handleChange = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ================= HANDLE UPDATE =================
  const handleUpdate = async (e: any) => {
    e.preventDefault();
    setLoading(true);

    const token = localStorage.getItem("token");

    const payload = {
      ...formData,
      age_min: formData.age_min ? parseInt(formData.age_min) : null,
      age_max: formData.age_max ? parseInt(formData.age_max) : null,
      vacancies: formData.vacancies ? parseInt(formData.vacancies) : null,
    };

    try {
      const res = await fetch(`${API}/api/jobs/${jobId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        alert(data.message || "Job updated successfully!");
        navigate("/dashboard?tab=jobs");
      } else {
        alert(data.message || "Update failed");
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
        <h2 className="text-2xl font-bold">✏ Edit Job</h2>
        <Button variant="secondary" onClick={() => navigate("/dashboard?tab=jobs")}>
          ← Back to Jobs
        </Button>
      </div>

      <form onSubmit={handleUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <input name="title" placeholder="Title" value={formData.title} onChange={handleChange} required className="border p-2 rounded" />

        <input name="department" placeholder="Department" value={formData.department} onChange={handleChange} className="border p-2 rounded" />

        <input name="organization" placeholder="Organization" value={formData.organization} onChange={handleChange} required className="border p-2 rounded" />

        <input name="qualification_required" placeholder="Qualification Required" value={formData.qualification_required} onChange={handleChange} className="border p-2 rounded" />

        <input type="number" name="age_min" placeholder="Min Age" value={formData.age_min} onChange={handleChange} className="border p-2 rounded" />

        <input type="number" name="age_max" placeholder="Max Age" value={formData.age_max} onChange={handleChange} className="border p-2 rounded" />

        <input type="number" name="vacancies" placeholder="Vacancies" value={formData.vacancies} onChange={handleChange} className="border p-2 rounded" />

        <input name="salary_range" placeholder="Salary Range" value={formData.salary_range} onChange={handleChange} className="border p-2 rounded" />

        <input type="date" name="last_date" value={formData.last_date} onChange={handleChange} className="border p-2 rounded" />

        <textarea name="description" placeholder="Job Description" value={formData.description} onChange={handleChange} className="border p-2 rounded md:col-span-2" rows={4} />

        <input name="apply_link" placeholder="Official Apply Link" value={formData.apply_link} onChange={handleChange} className="border p-2 rounded md:col-span-2" />

        <div className="md:col-span-2 mt-4">
          <Button type="submit" disabled={loading}>
            {loading ? "Updating..." : "Update Job"}
          </Button>
        </div>

      </form>
    </div>
  );
};

export default AdminEditJob;