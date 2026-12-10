import { useEffect, useState } from "react";
import { C, font, cardBase } from "../../theme";
import { adminRequest } from "../../services/adminApi";

const formatDate = (value) => new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

const downloadCsv = (rows) => {
  const lines = ["Email,Subscribed On", ...rows.map((r) => `${r.email},${formatDate(r.createdAt)}`)];
  const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

export default function Newsletter() {
  const [subscribers, setSubscribers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminRequest("/newsletter")
      .then(setSubscribers)
      .catch((err) => alert(err.message))
      .finally(() => setLoading(false));
  }, []);

  const removeSubscriber = async (id) => {
    if (!window.confirm("Is subscriber ko hatana hai?")) return;
    try {
      await adminRequest(`/newsletter/${id}`, { method: "DELETE" });
      setSubscribers((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  const shown = subscribers.filter((s) => s.email.includes(search.trim().toLowerCase()));

  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by email..."
            style={{ width: 300, boxSizing: "border-box", padding: "10px 12px", border: `1px solid ${C.line}`, borderRadius: 6, fontFamily: font, fontSize: 14 }}
          />
          <span style={{ fontSize: 14, color: C.muted }}>
            Total subscribers: <b style={{ color: C.navy }}>{subscribers.length}</b>
          </span>
        </div>
        <button
          onClick={() => downloadCsv(shown)}
          disabled={shown.length === 0}
          style={{ border: "none", cursor: "pointer", background: C.orange, color: "#fff", fontFamily: font, fontSize: 14, fontWeight: 600, padding: "11px 20px", borderRadius: 8, opacity: shown.length ? 1 : 0.5 }}
        >
          Download CSV
        </button>
      </div>

      <div style={{ ...cardBase, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ color: C.orange, textAlign: "left" }}>
              {["#", "Email", "Subscribed On", "Action"].map((h) => (
                <th key={h} style={{ padding: "14px 18px", fontWeight: 500 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((s, i) => (
              <tr key={s._id} style={{ borderTop: `1px solid ${C.line}` }}>
                <td style={{ padding: "12px 18px", color: C.muted }}>{i + 1}</td>
                <td style={{ padding: "12px 18px" }}>{s.email}</td>
                <td style={{ padding: "12px 18px" }}>{formatDate(s.createdAt)}</td>
                <td style={{ padding: "12px 18px" }}>
                  <button onClick={() => removeSubscriber(s._id)} style={{ border: "none", background: "none", cursor: "pointer", color: C.red, fontWeight: 600, fontFamily: font }}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!loading && shown.length === 0 && (
              <tr>
                <td colSpan={4} style={{ padding: 24, textAlign: "center", color: C.muted }}>Koi subscriber nahi mila</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
