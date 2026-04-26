const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const getHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
});

const handle = async (res) => {
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
};

// ─── Auth ───────────────────────────────────────────────
export const authAPI = {
  login: (email, password) =>
    fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ email, password }),
    }).then(handle),

  logout: () =>
    fetch(`${BASE_URL}/auth/logout`, { method: "POST", headers: getHeaders() }).then(handle),

  me: () => fetch(`${BASE_URL}/auth/me`, { headers: getHeaders() }).then(handle),
};

// ─── KPIs ────────────────────────────────────────────────
export const kpiAPI = {
  getAll: () => fetch(`${BASE_URL}/kpis`, { headers: getHeaders() }).then(handle),
};

// ─── Power BI ────────────────────────────────────────────
// Backend must exchange client credentials for an embed token
// POST /api/powerbi/token → { embedUrl, accessToken, expiry }
export const powerbiAPI = {
  getEmbedToken: (reportId) =>
    fetch(`${BASE_URL}/powerbi/token`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ reportId }),
    }).then(handle),
};

// ─── Reports ─────────────────────────────────────────────
export const reportsAPI = {
  getAll: () => fetch(`${BASE_URL}/reports`, { headers: getHeaders() }).then(handle),
  getById: (id) => fetch(`${BASE_URL}/reports/${id}`, { headers: getHeaders() }).then(handle),
};

// ─── Activity ────────────────────────────────────────────
export const activityAPI = {
  getRecent: () => fetch(`${BASE_URL}/activity`, { headers: getHeaders() }).then(handle),
};
