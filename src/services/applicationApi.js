// src/services/applicationsApi.js
// Set VITE_API_URL=http://YOUR_SERVER:5000 in admin_frontend/.env
export const API_ORIGIN = import.meta.env.VITE_API_URL || "http://localhost:5000";

// No auth for now (testing). Later, uncomment the Authorization line below
// and change the localStorage key to match your AdminLoginPage.
// const getToken = () => localStorage.getItem("adminToken");

const request = async (path, options = {}) => {
  const res = await fetch(`${API_ORIGIN}/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      // Authorization: `Bearer ${getToken()}`,
      ...(options.headers || {}),
    },
  });

  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(json.message || "Request failed");
  }

  return json;
};

export const fetchApplications = (resource, { status, search, page = 1 } = {}) => {
  const params = new URLSearchParams({ page });
  if (status) params.set("status", status);
  if (search) params.set("search", search);
  return request(`/${resource}?${params.toString()}`);
};

export const updateApplicationStatus = (resource, id, status) =>
  request(`/${resource}/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

// Works for both new records (filename) and old ones (full disk path)
export const documentUrl = (stored) =>
  stored ? `${API_ORIGIN}/uploads/${stored.split(/[\\/]/).pop()}` : null;