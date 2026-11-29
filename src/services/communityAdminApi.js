// src/services/communityAdminApi.js
// Self-contained: does not import from any other file
const API_ORIGIN = import.meta.env.VITE_API_URL || "http://localhost:5000";

// No auth for now (testing). Later add the Authorization header
const request = async (path, options = {}) => {
  const res = await fetch(`${API_ORIGIN}/api/community${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(json.message || "Request failed");
  }

  return json;
};

export const adminFetchQuestions = ({ status, search, page = 1 } = {}) => {
  const params = new URLSearchParams({ page });
  if (status) params.set("status", status);
  if (search) params.set("search", search);
  return request(`/admin/questions?${params.toString()}`);
};

export const adminAddExpertAnswer = (id, text, authorName) =>
  request(`/admin/questions/${id}/answers`, {
    method: "POST",
    body: JSON.stringify({ text, authorName }),
  });

export const adminUpdateQuestionStatus = (id, status) =>
  request(`/admin/questions/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

export const adminDeleteQuestion = (id) =>
  request(`/admin/questions/${id}`, { method: "DELETE" });