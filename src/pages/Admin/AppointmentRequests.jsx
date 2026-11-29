import { useEffect, useState } from "react";
import { C } from "../../theme";
import { listAppointments, updateAppointment, deleteAppointment } from "../../services/appointmentApi";

const card = { background: "#fff", borderRadius: 10, padding: 20, marginBottom: 18, boxShadow: "0 2px 12px rgba(31,27,122,0.06)" };
const th = { textAlign: "left", padding: "10px 8px", fontSize: 12, color: C.muted, borderBottom: `1px solid ${C.line}`, whiteSpace: "nowrap" };
const td = { padding: "12px 8px", fontSize: 13.5, borderBottom: `1px solid ${C.line}`, verticalAlign: "top" };
const btn = { padding: "7px 12px", borderRadius: 6, border: `1px solid ${C.line}`, background: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 600, color: C.text, textDecoration: "none", display: "inline-block" };

const STATUS = {
  pending: { label: "Pending", bg: "#FFF4E5", color: "#F58220" },
  contacted: { label: "Contacted", bg: "#E8F2FF", color: "#087BC1" },
  confirmed: { label: "Confirmed", bg: "#E8F8EE", color: "#16A34A" },
  cancelled: { label: "Cancelled", bg: "#FEECEC", color: "#DC2626" },
};

const FILTERS = ["all", "pending", "contacted", "confirmed", "cancelled"];

const fmt = (d) =>
  new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

export default function AppointmentRequests() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async (f = filter) => {
    setLoading(true);
    setError("");
    try {
      setItems(await listAppointments(f));
    } catch (e) {
      setError(e?.response?.data?.message || "Unable to load appointments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(filter); /* eslint-disable-next-line */ }, [filter]);

  const changeStatus = async (a, status) => {
    try {
      const updated = await updateAppointment(a._id, { status });
      setItems((p) => p.map((i) => (i._id === a._id ? updated : i)));
    } catch (e) {
      alert(e?.response?.data?.message || "Could not update");
    }
  };

  const editNote = async (a) => {
    const note = prompt("Internal note:", a.adminNote || "");
    if (note === null) return;
    try {
      const updated = await updateAppointment(a._id, { adminNote: note });
      setItems((p) => p.map((i) => (i._id === a._id ? updated : i)));
    } catch (e) {
      alert(e?.response?.data?.message || "Could not save note");
    }
  };

  const remove = async (a) => {
    if (!confirm(`Delete request from ${a.name}?`)) return;
    await deleteAppointment(a._id);
    setItems((p) => p.filter((i) => i._id !== a._id));
  };

  const q = search.trim().toLowerCase();
  const visible = items.filter(
    (a) =>
      !q ||
      `${a.name} ${a.phone} ${a.conditionName} ${a.doctorName} ${a.hospitalName}`.toLowerCase().includes(q)
  );

  const pendingCount = items.filter((i) => i.status === "pending").length;

  return (
    <div>
      <h2 style={{ color: C.indigo, marginTop: 0 }}>Appointment Requests</h2>

      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              ...btn, borderRadius: 20, padding: "8px 16px", textTransform: "capitalize",
              background: filter === f ? `linear-gradient(135deg, ${C.indigo}, ${C.navy})` : "#fff",
              color: filter === f ? "#fff" : C.text,
              border: filter === f ? "none" : `1px solid ${C.line}`,
            }}
          >
            {f}
          </button>
        ))}

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, phone, doctor..."
          style={{ marginLeft: "auto", padding: "8px 12px", border: `1px solid ${C.line}`, borderRadius: 6, fontSize: 13, minWidth: 220 }}
        />
        <button style={btn} onClick={() => load()}>Refresh</button>
      </div>

      {filter === "all" && pendingCount > 0 && (
        <p style={{ color: C.orange, fontWeight: 600, marginTop: 0 }}>{pendingCount} pending request(s)</p>
      )}

      <div style={{ ...card, overflowX: "auto" }}>
        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <p style={{ color: "#DC2626" }}>{error}</p>
        ) : visible.length === 0 ? (
          <p style={{ color: C.muted }}>No appointment requests found.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 900 }}>
            <thead>
              <tr>
                <th style={th}>Received</th>
                <th style={th}>Patient</th>
                <th style={th}>Booking for</th>
                <th style={th}>Preferred</th>
                <th style={th}>Message</th>
                <th style={th}>Status</th>
                <th style={th}></th>
              </tr>
            </thead>
            <tbody>
              {visible.map((a) => {
                const s = STATUS[a.status] || STATUS.pending;
                return (
                  <tr key={a._id}>
                    <td style={td}>{fmt(a.createdAt)}</td>

                    <td style={td}>
                      <b>{a.name}</b>
                      <div style={{ color: C.muted, fontSize: 12.5 }}>
                        {a.phone}{a.age ? ` • ${a.age} yrs` : ""}
                      </div>
                      {a.email && <div style={{ color: C.muted, fontSize: 12.5 }}>{a.email}</div>}
                    </td>

                    <td style={td}>
                      <div>{a.conditionName || "-"}</div>
                      {a.doctorName && <div style={{ color: C.muted, fontSize: 12.5 }}>Dr: {a.doctorName}</div>}
                      {a.hospitalName && <div style={{ color: C.muted, fontSize: 12.5 }}>{a.hospitalName}</div>}
                    </td>

                    <td style={td}>
                      {a.preferredDate}
                      <div style={{ color: C.muted, fontSize: 12.5 }}>{a.preferredTime}</div>
                    </td>

                    <td style={{ ...td, maxWidth: 220 }}>
                      {a.message || <span style={{ color: C.muted }}>-</span>}
                      {a.adminNote && (
                        <div style={{ marginTop: 6, fontSize: 12, color: C.indigo }}>Note: {a.adminNote}</div>
                      )}
                    </td>

                    <td style={td}>
                      <select
                        value={a.status}
                        onChange={(e) => changeStatus(a, e.target.value)}
                        style={{ padding: "6px 8px", borderRadius: 6, border: "none", fontWeight: 700, background: s.bg, color: s.color, cursor: "pointer" }}
                      >
                        {Object.entries(STATUS).map(([k, v]) => (
                          <option key={k} value={k}>{v.label}</option>
                        ))}
                      </select>
                    </td>

                    <td style={{ ...td, whiteSpace: "nowrap" }}>
                      <a style={btn} href={`tel:+91${a.phone}`}>Call</a>{" "}
                      <a
                        style={btn}
                        target="_blank"
                        rel="noreferrer"
                        href={`https://wa.me/91${a.phone}?text=${encodeURIComponent(`Hello ${a.name}, this is O Positive Health regarding your appointment request.`)}`}
                      >
                        WhatsApp
                      </a>{" "}
                      <button style={btn} onClick={() => editNote(a)}>Note</button>{" "}
                      <button style={{ ...btn, color: "#DC2626", borderColor: "#FECACA" }} onClick={() => remove(a)}>Delete</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}