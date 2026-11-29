import { useEffect, useState } from "react";
import { C } from "../../theme"; // path apne folder ke hisaab se
import {
  listConditions, createCondition, updateCondition, deleteCondition,
  addDoctor, removeDoctor, addHospital, removeHospital,
} from "../../services/conditionApi"; // path adjust karo

/* ---------- shared styles ---------- */
const card = { background: "#fff", borderRadius: 10, padding: 20, marginBottom: 18, boxShadow: "0 2px 12px rgba(31,27,122,0.06)" };
const input = { padding: "10px 12px", border: `1px solid ${C.line}`, borderRadius: 6, fontSize: 14, fontFamily: "inherit", width: "100%", boxSizing: "border-box" };
const labelStyle = { display: "flex", flexDirection: "column", gap: 6, fontSize: 13, fontWeight: 600, color: C.text };
const btn = { padding: "9px 16px", borderRadius: 6, border: `1px solid ${C.line}`, background: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600, color: C.text };
const btnPrimary = { ...btn, background: `linear-gradient(135deg, ${C.indigo}, ${C.navy})`, color: "#fff", border: "none" };
const btnDanger = { ...btn, color: "#DC2626", borderColor: "#FECACA" };
const th = { textAlign: "left", padding: "10px 8px", fontSize: 12, color: C.muted, borderBottom: `1px solid ${C.line}` };
const td = { padding: "10px 8px", fontSize: 14, borderBottom: `1px solid ${C.line}` };

const lines = (s) => s.split("\n").map((x) => x.trim()).filter(Boolean);

/* ---------- reusable add form ---------- */
function AddForm({ fields, onSubmit, label }) {
  const empty = Object.fromEntries(fields.map((f) => [f.name, ""]));
  const [v, setV] = useState(empty);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const body = { ...v };
      fields.forEach((f) => {
        if (f.type === "number") body[f.name] = Number(v[f.name]) || 0;
      });
      await onSubmit(body);
      setV(empty);
    } catch (err) {
      alert(err?.response?.data?.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 14, alignItems: "end" }}>
      {fields.map((f) => (
        <label key={f.name} style={labelStyle}>
          {f.label}
          <input
            style={input}
            type={f.type || "text"}
            step={f.type === "number" ? "any" : undefined}
            required={f.required}
            value={v[f.name]}
            onChange={(e) => setV({ ...v, [f.name]: e.target.value })}
          />
        </label>
      ))}
      <button style={{ ...btnPrimary, opacity: busy ? 0.6 : 1 }} disabled={busy}>
        {busy ? "Saving..." : label}
      </button>
    </form>
  );
}

/* ---------- manage one condition ---------- */
function Manage({ initial, onBack }) {
  const [data, setData] = useState(initial);
  const [tab, setTab] = useState("info");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: initial.name || "",
    icon: initial.icon || "",
    iconUrl: initial.iconUrl || "",
    overview: initial.overview || "",
    symptoms: (initial.symptoms || []).join("\n"),
    treatments: (initial.treatments || []).join("\n"),
  });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateCondition(data._id, {
        ...form,
        symptoms: lines(form.symptoms),
        treatments: lines(form.treatments),
      });
      setData(updated);
      alert("Saved");
    } catch (err) {
      alert(err?.response?.data?.message || "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    ["info", "Basic info"],
    ["doctors", `Doctors (${data.doctors.length})`],
    ["hospitals", `Hospitals (${data.hospitals.length})`],
  ];

  return (
    <div>
      <button style={btn} onClick={() => onBack(data)}>← Back to conditions</button>
      <h2 style={{ color: C.indigo, margin: "16px 0" }}>{data.name}</h2>

      <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
        {tabs.map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            style={{
              ...btn, borderRadius: 20, padding: "9px 18px",
              background: tab === k ? `linear-gradient(135deg, ${C.indigo}, ${C.navy})` : "#fff",
              color: tab === k ? "#fff" : C.text,
              border: tab === k ? "none" : `1px solid ${C.line}`,
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "info" && (
        <form style={{ ...card, display: "flex", flexDirection: "column", gap: 14 }} onSubmit={save}>
          <label style={labelStyle}>Name
            <input style={input} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label style={labelStyle}>Icon (Ionicons name, e.g. heart, body, water)
            <input style={input} value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
          </label>
          <label style={labelStyle}>Icon image URL (optional)
            <input style={input} value={form.iconUrl} onChange={(e) => setForm({ ...form, iconUrl: e.target.value })} />
          </label>
          <label style={labelStyle}>Overview
            <textarea style={input} rows={6} value={form.overview} onChange={(e) => setForm({ ...form, overview: e.target.value })} />
          </label>
          <label style={labelStyle}>Symptoms (one per line)
            <textarea style={input} rows={5} value={form.symptoms} onChange={(e) => setForm({ ...form, symptoms: e.target.value })} />
          </label>
          <label style={labelStyle}>Treatments (one per line)
            <textarea style={input} rows={5} value={form.treatments} onChange={(e) => setForm({ ...form, treatments: e.target.value })} />
          </label>
          <div>
            <button style={{ ...btnPrimary, opacity: saving ? 0.6 : 1 }} disabled={saving}>
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      )}

      {tab === "doctors" && (
        <>
          <div style={card}>
            <h3 style={{ marginTop: 0, color: C.text }}>Add doctor</h3>
            <AddForm
              label="Add doctor"
              onSubmit={async (b) => setData(await addDoctor(data._id, b))}
              fields={[
                { name: "name", label: "Name *", required: true },
                { name: "specialization", label: "Specialization" },
                { name: "qualification", label: "Qualification" },
                { name: "experience", label: "Experience (years)", type: "number" },
                { name: "rating", label: "Rating (0-5)", type: "number" },
                { name: "hospital", label: "Hospital" },
                { name: "image", label: "Photo URL" },
              ]}
            />
          </div>
          <div style={card}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr><th style={th}>Name</th><th style={th}>Specialization</th><th style={th}>Exp</th><th style={th}>Rating</th><th style={th}></th></tr>
              </thead>
              <tbody>
                {data.doctors.map((d) => (
                  <tr key={d._id}>
                    <td style={td}>{d.name}</td>
                    <td style={td}>{d.specialization}</td>
                    <td style={td}>{d.experience} yrs</td>
                    <td style={td}>{d.rating}</td>
                    <td style={{ ...td, textAlign: "right" }}>
                      <button
                        style={btnDanger}
                        onClick={async () => {
                          if (confirm(`Remove ${d.name}?`)) setData(await removeDoctor(data._id, d._id));
                        }}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data.doctors.length === 0 && <p style={{ color: C.muted }}>No doctors added yet.</p>}
          </div>
        </>
      )}

      {tab === "hospitals" && (
        <>
          <div style={card}>
            <h3 style={{ marginTop: 0, color: C.text }}>Add hospital / clinic</h3>
            <AddForm
              label="Add hospital"
              onSubmit={async (b) => setData(await addHospital(data._id, b))}
              fields={[
                { name: "name", label: "Name *", required: true },
                { name: "address", label: "Address" },
                { name: "rating", label: "Rating (0-5)", type: "number" },
                { name: "ratingCount", label: "Number of ratings", type: "number" },
                { name: "phone", label: "Phone" },
                { name: "logo", label: "Logo URL" },
              ]}
            />
          </div>
          <div style={card}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr><th style={th}>Name</th><th style={th}>Address</th><th style={th}>Rating</th><th style={th}></th></tr>
              </thead>
              <tbody>
                {data.hospitals.map((h) => (
                  <tr key={h._id}>
                    <td style={td}>{h.name}</td>
                    <td style={td}>{h.address}</td>
                    <td style={td}>{h.rating} ({h.ratingCount})</td>
                    <td style={{ ...td, textAlign: "right" }}>
                      <button
                        style={btnDanger}
                        onClick={async () => {
                          if (confirm(`Remove ${h.name}?`)) setData(await removeHospital(data._id, h._id));
                        }}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data.hospitals.length === 0 && <p style={{ color: C.muted }}>No hospitals added yet.</p>}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- page ---------- */
export default function Conditions() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const load = async () => {
    try {
      setItems(await listConditions());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (selected) {
    return (
      <Manage
        key={selected._id}
        initial={selected}
        onBack={() => { setSelected(null); load(); }}
      />
    );
  }

  return (
    <div>
      <h2 style={{ color: C.indigo, marginTop: 0 }}>Conditions</h2>

      <div style={card}>
        <h3 style={{ marginTop: 0, color: C.text }}>Add new condition</h3>
        <AddForm
          label="Create condition"
          onSubmit={async (b) => {
            const created = await createCondition(b);
            setItems((p) => [...p, created]);
          }}
          fields={[
            { name: "name", label: "Name *", required: true },
            { name: "icon", label: "Icon (Ionicons name, e.g. heart)" },
          ]}
        />
      </div>

      <div style={card}>
        {loading ? (
          <p>Loading...</p>
        ) : items.length === 0 ? (
          <p style={{ color: C.muted }}>No conditions yet.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr><th style={th}>Name</th><th style={th}>Doctors</th><th style={th}>Hospitals</th><th style={th}></th></tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c._id}>
                  <td style={td}>{c.name}</td>
                  <td style={td}>{c.doctors?.length || 0}</td>
                  <td style={td}>{c.hospitals?.length || 0}</td>
                  <td style={{ ...td, textAlign: "right" }}>
                    <button style={{ ...btn, marginRight: 8 }} onClick={() => setSelected(c)}>Manage</button>
                    <button
                      style={btnDanger}
                      onClick={async () => {
                        if (!confirm(`Delete "${c.name}"? Its doctors and hospitals will also be deleted.`)) return;
                        await deleteCondition(c._id);
                        setItems((p) => p.filter((i) => i._id !== c._id));
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}