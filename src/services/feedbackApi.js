
import { API_ORIGIN } from "./applicationApi";

// Get Admin Feedback
export const getAdminFeedback = async (params = "") => {
  const token = localStorage.getItem("adminToken");

  const res = await fetch(
    `${API_ORIGIN}/api/community/admin/feedback?${params}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || "Failed to fetch feedback");
  }

  return data;
};

// Delete Admin Feedback
export const deleteAdminFeedback = async (id) => {
  const token = localStorage.getItem("adminToken");

  const res = await fetch(
    `${API_ORIGIN}/api/community/admin/feedback/${id}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || "Failed to delete feedback");
  }

  return data;
};
