const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:5000/api";

let authToken = localStorage.getItem("esgAuthToken") || "";

export function setAuthToken(token) {
  authToken = token || "";
  if (authToken) {
    localStorage.setItem("esgAuthToken", authToken);
  } else {
    localStorage.removeItem("esgAuthToken");
  }
}

async function request(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API request failed: ${response.status}`);
  }

  return response.json();
}

export const api = {
  login: (payload) => request("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  signup: (payload) => request("/auth/signup", { method: "POST", body: JSON.stringify(payload) }),
  me: () => request("/auth/me"),
  getSummary: () => request("/analytics/summary"),
  getSmes: () => request("/smes"),
  getModelMetrics: () => request("/model/metrics"),
  predict: (payload) => request("/predict", { method: "POST", body: JSON.stringify(payload) }),
  saveAssessment: (payload) => request("/smes", { method: "POST", body: JSON.stringify(payload) })
};
