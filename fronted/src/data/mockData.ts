export interface Job {
  id: string;
  title: string;
  department: string;
  organization: string;
  state: string;
  qualification_required: string;
  age_min: number;
  age_max: number;
  category: string;
  vacancies: number;
  salary_range: string;
  last_date: string;
  posted_date: string;
  description: string;
  apply_link: string;
  status: "active" | "expired";
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  qualification: string;
  age: number;
  state: string;
  role: "user" | "admin";
}

/* ======================================================
   MOCK JOBS (Only For Demo – Backend Is Primary Now)
====================================================== */

export const MOCK_JOBS: Job[] = [
  {
    id: "1",
    title: "Assistant Section Officer",
    department: "Ministry of Finance",
    organization: "Staff Selection Commission (SSC)",
    state: "All India",
    qualification_required: "Graduate",
    age_min: 18,
    age_max: 30,
    category: "SSC",
    vacancies: 1520,
    salary_range: "₹44,900 – ₹1,42,400",
    last_date: "2026-03-15",
    posted_date: "2026-02-10",
    description:
      "Applications are invited for the post of Assistant Section Officer under CGL Examination.",
    apply_link: "#",
    status: "active",
  },
];

/* ======================================================
   ALL 28 INDIAN STATES
====================================================== */

export const STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

/* ======================================================
   QUALIFICATIONS
====================================================== */

export const QUALIFICATIONS = [
  "10th Pass",
  "12th Pass",
  "Diploma",
  "Graduate",
  "Post Graduate",
  "B.Tech/B.E.",
  "B.Ed",
  "B.Sc",
  "MBA",
  "MBBS",
  "LLB",
];

/* ======================================================
   CATEGORIES (Matching Backend)
====================================================== */

export const CATEGORIES = [
  "Banking",
  "Railway",
  "Defence",
  "Teaching",
  "PSU",
  "Police",
  "SSC",
  "UPSC",
];