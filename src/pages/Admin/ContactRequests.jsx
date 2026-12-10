import { useEffect, useState } from "react";
import { C, font, cardBase } from "../../theme";
import { adminRequest } from "../../services/adminApi";

const STATUSES = ["new", "contacted", "closed"];
const STATUS_COLOR = { new: C.orange, contacted: C.teal, closed: C.green };

const cell = { padding: "12px 14px", fontSize: 14, borderTop: `1px solid ${C.line}`, verticalAlign: "top" };

export default function ContactRequests() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    adminRequest(`/contact-requests${status ? `?status=${status}` : ""}`)
      .then(setRows)
      .catch((err) => alert(err.message))
      .finally(() => setLoading(false));
  }, [status]);

  const changeStatus = async (id, value) => {
    try {
      const updated = await adminRequest(`/contact-requests/${id}`, { method: "PATCH", body: { status: value } });
      setRows((prev) => (status && status !== value ? prev.filter((r) => r._id !== id) : prev.map((r) => (r._id === id ? updated : r))));
    } catch (err) {
      alert(err.message);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Is request ko delete karna hai?")) return;
    try {
      await adminRequest(`/contact-requests/${id}`, { method: "DELETE" });
      setRows((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div style={{ fontFamily: font }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {["", ...STATUSES].map((value) => (
          <button
            key={value || "all"}
            onClick={() => setStatus(value)}
            style={{
              cursor: "pointer",
              border: `1px solid ${status === value ? C.indigo : C.line}`,
              background: status === value ? C.indigo : "#fff",
              color: status === value ? "#fff" : C.text,
              fontFamily: font,
              fontSize: 13,
              fontWeight: 600,
              padding: "8px 16px",
              borderRadius: 20,
              textTransform: "capitalize",
            }}
          >
            {value || "All"}
          </button>
        ))}
      </div>

      <div style={{ ...cardBase, overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ color: C.orange, textAlign: "left" }}>
              {["Type", "Name", "Mobile", "Speciality / City", "Message", "Date", "Status", ""].map((h) => (
                <th key={h} style={{ padding: "14px", fontWeight: 500, fontSize: 13 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r._id}>
                <td style={cell}>{r.type}</td>
                <td style={cell}>{r.name}</td>
                <td style={cell}><a href={`tel:+91${r.mobile}`} style={{ color: C.indigo }}>{r.mobile}</a></td>
                <td style={cell}>{[r.speciality, r.city].filter(Boolean).join(" / ") || "-"}</td>
                <td style={{ ...cell, maxWidth: 260 }}>{r.message || "-"}</td>
                <td style={{ ...cell, whiteSpace: "nowrap" }}>{new Date(r.createdAt).toLocaleDateString("en-IN")}</td>
                <td style={cell}>
                  <select
                    value={r.status}
                    onChange={(e) => changeStatus(r._id, e.target.value)}
                    style={{ padding: "6px 8px", borderRadius: 6, border: `1px solid ${STATUS_COLOR[r.status]}`, color: STATUS_COLOR[r.status], fontFamily: font, textTransform: "capitalize" }}
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
                <td style={cell}>
                  <button onClick={() => remove(r._id)} style={{ border: "none", background: "none", cursor: "pointer", color: C.red, fontWeight: 600, fontFamily: font }}>Delete</button>
                </td>
              </tr>
            ))}
            {!loading && rows.length === 0 && (
              <tr><td colSpan={8} style={{ ...cell, textAlign: "center", color: C.muted }}>Koi request nahi hai</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
