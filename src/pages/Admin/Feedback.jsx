import { useEffect, useState } from "react";
import { C, font, cardBase } from "../../theme";
import { adminRequest } from "../../services/adminApi";

const thStyle = {
  textAlign: "left",
  padding: "12px 14px",
  fontSize: 13,
  color: C.muted,
  borderBottom: `1px solid ${C.line}`,
};

const tdStyle = {
  padding: "12px 14px",
  fontSize: 14,
  color: C.text,
  borderBottom: `1px solid ${C.line}`,
  verticalAlign: "top",
};

const stars = (rating) => "★".repeat(rating) + "☆".repeat(5 - rating);

export default function Feedback() {
  const [data, setData] = useState({ total: 0, average: 0, items: [] });
  const [rating, setRating] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    adminRequest(`/feedbacks${rating ? `?rating=${rating}` : ""}`)
      .then((result) => {
        setData(result);
        setError("");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [rating]);

  const removeFeedback = async (id) => {
    if (!window.confirm("Is feedback ko delete karna hai?")) return;
    try {
      await adminRequest(`/feedbacks/${id}`, { method: "DELETE" });
      setData((prev) => ({ ...prev, items: prev.items.filter((item) => item._id !== id) }));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div style={{ fontFamily: font }}>
      <div style={{ display: "flex", gap: 16, marginBottom: 20, flexWrap: "wrap", alignItems: "stretch" }}>
        <div style={{ ...cardBase, padding: 20, minWidth: 180 }}>
          <div style={{ fontSize: 13, color: C.muted }}>Total Feedback</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: C.indigo }}>{data.total}</div>
        </div>
        <div style={{ ...cardBase, padding: 20, minWidth: 180 }}>
          <div style={{ fontSize: 13, color: C.muted }}>Average Rating</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: C.orange }}>{data.average} ★</div>
        </div>
        <div style={{ marginLeft: "auto", alignSelf: "flex-end" }}>
          <select
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            style={{ padding: "10px 12px", border: `1px solid ${C.line}`, borderRadius: 6, fontFamily: font, fontSize: 14 }}
          >
            <option value="">All ratings</option>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n} star</option>
            ))}
          </select>
        </div>
      </div>

      {error && <div style={{ ...cardBase, padding: 14, marginBottom: 16, color: C.red }}>{error}</div>}

      <div style={{ ...cardBase, padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["User", "Contact", "Rating", "Message", "Date", ""].map((h) => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.items.map((item) => (
              <tr key={item._id}>
                <td style={tdStyle}>{item.user?.name || "-"}</td>
                <td style={tdStyle}>
                  <div>{item.user?.phone || "-"}</div>
                  {item.user?.email && <div style={{ fontSize: 12, color: C.muted }}>{item.user.email}</div>}
                </td>
                <td style={{ ...tdStyle, color: C.orange, whiteSpace: "nowrap" }}>{stars(item.rating)}</td>
                <td style={tdStyle}>{item.message || "-"}</td>
                <td style={{ ...tdStyle, whiteSpace: "nowrap" }}>{new Date(item.createdAt).toLocaleDateString("en-IN")}</td>
                <td style={tdStyle}>
                  <button
                    onClick={() => removeFeedback(item._id)}
                    style={{ border: "none", background: "none", cursor: "pointer", color: C.red, fontWeight: 600, fontFamily: font }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!loading && data.items.length === 0 && (
              <tr>
                <td style={{ ...tdStyle, textAlign: "center" }} colSpan={6}>Abhi koi feedback nahi aaya</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
