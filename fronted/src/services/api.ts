/**
 * Job Basket – API Service Layer
 * 
 * Configure API_BASE_URL to point to your backend server.
 * All endpoints follow REST conventions.
 * Falls back to mock data when no server is configured.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

const USE_MOCK = !API_BASE_URL;

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = localStorage.getItem("auth_token");

  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(error.message || `API Error: ${res.status}`);
  }

  return res.json();
}

// ─── Auth ────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    request<{ token: string; user: any }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (data: { name: string; email: string; password: string; qualification?: string; age?: number; state?: string }) =>
    request<{ token: string; user: any }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  me: () => request<any>("/api/auth/me"),
};

// ─── Jobs ────────────────────────────────────────────────────
export interface JobFilters {
  search?: string;
  state?: string;
  qualification?: string;
  category?: string;
  page?: number;
  limit?: number;
  sort_by?: "last_date" | "posted_date" | "relevance";
}

export const jobsApi = {
  list: (filters?: JobFilters) => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== undefined && v !== "") params.set(k, String(v));
      });
    }
    return request<{ jobs: any[]; total: number }>(`/api/jobs?${params}`);
  },
  getById: (id: string) => request<any>(`/api/jobs/${id}`),
  create: (data: any) => request<any>("/api/jobs", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => request<any>(`/api/jobs/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: string) => request<void>(`/api/jobs/${id}`, { method: "DELETE" }),
};

// ─── Saved Jobs ──────────────────────────────────────────────
export const savedJobsApi = {
  list: () => request<any[]>("/api/saved-jobs"),
  save: (jobId: string) => request<void>("/api/saved-jobs", { method: "POST", body: JSON.stringify({ job_id: jobId }) }),
  unsave: (jobId: string) => request<void>(`/api/saved-jobs/${jobId}`, { method: "DELETE" }),
};

// ─── Applications ────────────────────────────────────────────
export const applicationsApi = {
  list: () => request<any[]>("/api/applications"),
  apply: (jobId: string) => request<any>("/api/applications", { method: "POST", body: JSON.stringify({ job_id: jobId }) }),
};

// ─── Activity Tracking ──────────────────────────────────────
export const activityApi = {
  track: (jobId: string, action: "view" | "save" | "unsave" | "apply" | "share") =>
    request<void>("/api/activity", { method: "POST", body: JSON.stringify({ job_id: jobId, action }) }),
};

// ─── Notifications ──────────────────────────────────────────
export const notificationsApi = {
  list: () => request<any[]>("/api/notifications"),
  markRead: (id: string) => request<void>(`/api/notifications/${id}/read`, { method: "PATCH" }),
  markAllRead: () => request<void>("/api/notifications/read-all", { method: "PATCH" }),
};

// ─── Recommendations ────────────────────────────────────────
export const recommendationsApi = {
  get: () => request<any[]>("/api/recommendations"),
};

// ─── Admin ──────────────────────────────────────────────────
export const adminApi = {
  stats: () => request<any>("/api/admin/stats"),
  users: (page?: number) => request<any>(`/api/admin/users?page=${page || 1}`),
};

export { USE_MOCK, API_BASE_URL };
