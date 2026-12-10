import { useEffect, useState } from "react";
import { C, font, cardBase } from "../../theme";
import uploadImage, { showImage } from "../../uploadImage";
import { adminRequest } from "../../services/adminApi";

// Which fields each app page uses, and what to call them
const PAGES = {
  about: {
    label: "About Us",
    fields: { title: "Title", tagline: "Blue strip text", phone: "Call number", whatsapp: "WhatsApp number", email: "Email" },
    image: true,
    sections: { heading: "Heading (optional), e.g. Our Vision", body: "Paragraph" },
  },
  contact: {
    label: "Contact Us",
    fields: { title: "Heading", intro: "Intro text", phone: "Call number", email: "Email", address: "Address" },
  },
  faqs: { label: "FAQs", fields: { title: "Heading" }, sections: { heading: "Question", body: "Answer" } },
  help: { label: "Help", fields: { title: "Heading" }, sections: { heading: "Question", body: "Answer" } },
  terms: { label: "Terms and Conditions", fields: { title: "Title", intro: "Intro" }, sections: { heading: "Heading", body: "Text" } },
  privacy: { label: "Privacy Policy", fields: { title: "Title", intro: "Intro" }, sections: { heading: "Heading", body: "Text" } },
  refer: {
    label: "Refer Friends",
    fields: { title: "Title", intro: "Sub text", tagline: "Share message", link: "App download link" },
    sections: { body: "Point" },
  },
};

const LONG_FIELDS = ["intro", "tagline", "address"];

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "10px 12px",
  border: `1px solid ${C.line}`,
  borderRadius: 6,
  fontFamily: font,
  fontSize: 14,
};

const labelStyle = { display: "block", fontSize: 12, fontWeight: 600, marginBottom: 6 };

const linkButton = (color) => ({ border: "none", background: "none", cursor: "pointer", color, fontWeight: 600, fontFamily: font, padding: 0 });

function SectionsEditor({ sections, config, onChange }) {
  const update = (index, key, value) => onChange(sections.map((s, i) => (i === index ? { ...s, [key]: value } : s)));

  const move = (index, step) => {
    const target = index + step;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div>
      {sections.map((section, index) => (
        <div key={index} style={{ border: `1px solid ${C.line}`, borderRadius: 8, padding: 12, marginBottom: 10 }}>
          {config.heading && (
            <input
              value={section.heading}
              onChange={(e) => update(index, "heading", e.target.value)}
              placeholder={config.heading}
              style={{ ...inputStyle, marginBottom: 8, fontWeight: 600 }}
            />
          )}
          <textarea
            value={section.body}
            onChange={(e) => update(index, "body", e.target.value)}
            rows={config.heading ? 3 : 1}
            placeholder={config.body}
            style={{ ...inputStyle, resize: "vertical" }}
          />
          <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
            <button type="button" onClick={() => move(index, -1)} style={linkButton(C.indigo)}>↑ Up</button>
            <button type="button" onClick={() => move(index, 1)} style={linkButton(C.indigo)}>↓ Down</button>
            <button type="button" onClick={() => onChange(sections.filter((_, i) => i !== index))} style={linkButton(C.red)}>Delete</button>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...sections, { heading: "", body: "" }])}
        style={{ cursor: "pointer", background: "#fff", border: `1px dashed ${C.indigo}`, color: C.indigo, fontFamily: font, fontSize: 14, fontWeight: 600, padding: "9px 18px", borderRadius: 8 }}
      >
        + Add {(config.heading || config.body).split(" ")[0].toLowerCase()}
      </button>
    </div>
  );
}

export default function AppPages() {
  const [pageKey, setPageKey] = useState("about");
  const [form, setForm] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const config = PAGES[pageKey];

  useEffect(() => {
    setForm(null);
    setMessage("");
    adminRequest(`/pages/${pageKey}`)
      .then(setForm)
      .catch((err) => alert(err.message));
  }, [pageKey]);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const chooseImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const url = await uploadImage(file);
    setUploading(false);
    if (url) setField("image", url);
  };

  const save = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(Object.keys(config.fields).map((key) => [key, form[key]]));
    if (config.image) body.image = form.image;
    if (config.sections) body.sections = form.sections;

    try {
      setSaving(true);
      setForm(await adminRequest(`/pages/${pageKey}`, { method: "PUT", body }));
      setMessage(`Saved. The ${config.label} page is updated in the app.`);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ fontFamily: font, maxWidth: 860 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {Object.entries(PAGES).map(([key, page]) => (
          <button
            key={key}
            onClick={() => setPageKey(key)}
            style={{
              cursor: "pointer",
              border: `1px solid ${key === pageKey ? C.indigo : C.line}`,
              background: key === pageKey ? C.indigo : "#fff",
              color: key === pageKey ? "#fff" : C.text,
              fontFamily: font,
              fontSize: 13,
              fontWeight: 600,
              padding: "8px 14px",
              borderRadius: 20,
            }}
          >
            {page.label}
          </button>
        ))}
      </div>

      {!form ? (
        <div style={{ ...cardBase, padding: 24, color: C.muted }}>Loading...</div>
      ) : (
        <form onSubmit={save} style={{ ...cardBase, padding: "24px 28px" }}>
          <h2 style={{ margin: "0 0 18px", fontSize: 20, color: C.navy }}>{config.label} page (mobile app)</h2>

          <div style={{ display: "grid", gap: 14 }}>
            {Object.entries(config.fields).map(([key, label]) => (
              <div key={key}>
                <label style={labelStyle}>{label}{key === "title" ? "*" : ""}</label>
                {LONG_FIELDS.includes(key) ? (
                  <textarea value={form[key]} onChange={(e) => setField(key, e.target.value)} rows={3} style={{ ...inputStyle, resize: "vertical" }} />
                ) : (
                  <input value={form[key]} onChange={(e) => setField(key, e.target.value)} required={key === "title"} style={inputStyle} />
                )}
              </div>
            ))}

            {config.image && (
              <div>
                <label style={labelStyle}>Banner photo</label>
                <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                  {form.image && <img src={showImage(form.image)} alt="" style={{ width: 160, height: 90, borderRadius: 6, objectFit: "cover" }} />}
                  <input type="file" accept="image/*" onChange={chooseImage} />
                  {uploading && <span style={{ fontSize: 13, color: C.muted }}>Uploading...</span>}
                  {form.image && <button type="button" onClick={() => setField("image", "")} style={linkButton(C.red)}>Remove photo</button>}
                </div>
                {!form.image && <div style={{ fontSize: 12, color: C.muted, marginTop: 6 }}>If no photo is added, the app shows its default photo</div>}
              </div>
            )}

            {config.sections && (
              <div>
                <label style={labelStyle}>{config.sections.heading ? "Sections" : "Points"}</label>
                <SectionsEditor sections={form.sections} config={config.sections} onChange={(value) => setField("sections", value)} />
              </div>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 14, marginTop: 22 }}>
            {message && <span style={{ fontSize: 13, color: C.green }}>{message}</span>}
            <button
              type="submit"
              disabled={saving || uploading}
              style={{ cursor: "pointer", border: "none", background: C.indigo, color: "#fff", fontFamily: font, fontSize: 14, fontWeight: 600, padding: "10px 26px", borderRadius: 8, opacity: saving || uploading ? 0.6 : 1 }}
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
