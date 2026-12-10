const BASE = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/admin`;

// Shared fetch for admin pages: adds token, parses JSON, throws with the server message
export const adminRequest = async (path, { method = "GET", body } = {}) => {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      Authorization: "Bearer " + localStorage.getItem("adminToken"),
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
};
