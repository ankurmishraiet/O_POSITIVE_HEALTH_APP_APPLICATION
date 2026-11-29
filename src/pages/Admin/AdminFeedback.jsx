import { useEffect, useState } from "react";
import { C } from "../../theme";
// Apni service file ka sahi naam/path daalo (jisme getAdminFeedback aur deleteAdminFeedback hain)
import { getAdminFeedback, deleteAdminFeedback } from "../../services/feedbackApi";

const cardStyle = {
  background: "#fff",
  borderRadius: 10,
  boxShadow: "0 2px 16px rgba(31,27,122,0.06)",
  padding: 20,
};

const btnStyle = (disabled) => ({
  padding: "8px 16px",
  borderRadius: 6,
  border: `1px solid ${C.line}`,
  background: disabled ? "#f3f3f7" : "#fff",
  color: disabled ? C.muted : C.indigo,
  cursor: disabled ? "not-allowed" : "pointer",
  fontSize: 13,
});

export default function AdminFeedback() {
  const [data, setData] = useState({
    feedback: [],
    pages: 1,
    total: 0,
    averageRating: 0,
    totalFeedback: 0,
  });
  const [page, setPage] = useState(1);
  const [rating, setRating] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const query = new URLSearchParams({ page, limit: 10 });
      if (rating) query.append("rating", rating);
      const res = await getAdminFeedback(query.toString());
      setData(res);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, rating]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this feedback?")) return;
    try {
      await deleteAdminFeedback(id);
      // Agar last item delete hua to pichle page par jao
      if (data.feedback.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        load();
      }
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ color: C.indigo, margin: "0 0 16px" }}>User Feedback</h2>

      {/* Stats */}
      <div style={{ display: "flex", gap: 16, marginBottom: 20, flexWrap: "wrap" }}>
        <div style={{ ...cardStyle, minWidth: 180 }}>
          <div style={{ fontSize: 12, color: C.muted }}>Total Feedback</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: C.indigo }}>
            {data.totalFeedback}
          </div>
        </div>
        <div style={{ ...cardStyle, minWidth: 180 }}>
          <div style={{ fontSize: 12, color: C.muted }}>Average Rating</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: C.orange }}>
            {data.averageRating} <span style={{ fontSize: 14, color: C.muted }}>/ 5</span>
          </div>
        </div>
      </div>

      {/* Table card */}
      <div style={cardStyle}>
        <div style={{ marginBottom: 14 }}>
          <select
            value={rating}
            onChange={(e) => {
              setPage(1);
              setRating(e.target.value);
            }}
            style={{
              padding: "8px 12px",
              borderRadius: 6,
              border: `1px solid ${C.line}`,
              fontSize: 13,
              color: C.text,
            }}
          >
            <option value="">All ratings</option>
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>
                {r} star
              </option>
            ))}
          </select>
        </div>

        {loading && <p style={{ color: C.muted }}>Loading...</p>}
        {error && <p style={{ color: "#d32f2f" }}>{error}</p>}
        {!loading && !error && data.feedback.length === 0 && (
          <p style={{ color: C.muted }}>No feedback yet.</p>
        )}

        {!loading && data.feedback.length > 0 && (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}
            >
              <thead>
                <tr style={{ textAlign: "left", borderBottom: `2px solid ${C.line}` }}>
                  {["Name", "Rating", "Message", "Date", ""].map((h) => (
                    <th
                      key={h}
                      style={{ padding: "10px 12px", color: C.indigo, fontWeight: 600 }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.feedback.map((f) => (
                  <tr key={f._id} style={{ borderBottom: `1px solid ${C.line}` }}>
                    <td style={{ padding: "10px 12px", color: C.text }}>
                      {f.name || "Guest"}
                    </td>
                    <td
                      style={{
                        padding: "10px 12px",
                        color: C.orange,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {"★".repeat(f.rating)}
                      {"☆".repeat(5 - f.rating)}
                    </td>
                    <td
                      style={{
                        padding: "10px 12px",
                        color: C.text,
                        maxWidth: 380,
                        wordBreak: "break-word",
                      }}
                    >
                      {f.message}
                    </td>
                    <td
                      style={{
                        padding: "10px 12px",
                        color: C.muted,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {f.createdAt ? new Date(f.createdAt).toLocaleString() : "-"}
                    </td>
                    <td style={{ padding: "10px 12px" }}>
                      <button
                        onClick={() => handleDelete(f._id)}
                        style={{
                          padding: "6px 12px",
                          borderRadius: 6,
                          border: "none",
                          background: "#fdecea",
                          color: "#d32f2f",
                          cursor: "pointer",
                          fontSize: 12,
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div
          style={{
            marginTop: 18,
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <button
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            style={btnStyle(page <= 1)}
          >
            Prev
          </button>
          <span style={{ fontSize: 13, color: C.muted }}>
            Page {page} of {data.pages || 1}
          </span>
          <button
            disabled={page >= (data.pages || 1)}
            onClick={() => setPage(page + 1)}
            style={btnStyle(page >= (data.pages || 1))}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}