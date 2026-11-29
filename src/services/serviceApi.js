
const API_ORIGIN = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000"
).replace(/\/+$/, "");

const BASE = `${API_ORIGIN}/api`;

async function req(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      ...(opts.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export const api = {
  list: () => req("/admin/services"),

  create: (b) =>
    req("/admin/services", {
      method: "POST",
      body: JSON.stringify(b),
    }),

  update: (id, b) =>
    req(`/admin/services/${id}`, {
      method: "PUT",
      body: JSON.stringify(b),
    }),

  remove: (id) =>
    req(`/admin/services/${id}`, {
      method: "DELETE",
    }),

  reorder: (ids) =>
    req("/admin/services/reorder", {
      method: "PUT",
      body: JSON.stringify({ ids }),
    }),
};
