import { useEffect, useState } from "react";
import { C, font, cardBase } from "../../theme";
import uploadImage, { showImage } from "../../uploadImage";
import { adminRequest } from "../../services/adminApi";

const emptyForm = { title: "", category: "", image: "" };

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

export default function Gallery() {
  const [photos, setPhotos] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadPhotos = () =>
    adminRequest("/gallery")
      .then(setPhotos)
      .catch((err) => alert(err.message));

  useEffect(() => {
    loadPhotos();
  }, []);

  const openForm = (photo) => {
    setForm(photo ? { title: photo.title, category: photo.category, image: photo.image } : emptyForm);
    setEditId(photo?._id || null);
    setShowForm(true);
  };

  const chooseImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const url = await uploadImage(file);
    setUploading(false);
    if (url) setForm((prev) => ({ ...prev, image: url }));
  };

  const savePhoto = async (e) => {
    e.preventDefault();
    if (!form.image) {
      alert("Photo upload karo");
      return;
    }
    try {
      setSaving(true);
      await adminRequest(editId ? `/gallery/${editId}` : "/gallery", {
        method: editId ? "PUT" : "POST",
        body: form,
      });
      setShowForm(false);
      loadPhotos();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deletePhoto = async (id) => {
    if (!window.confirm("Is photo ko delete karna hai?")) return;
    try {
      await adminRequest(`/gallery/${id}`, { method: "DELETE" });
      setPhotos((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  const text = search.toLowerCase();
  const shown = photos.filter((p) => `${p.title} ${p.category}`.toLowerCase().includes(text));

  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search photos by title or category..."
          style={{ ...inputStyle, width: 320 }}
        />
        <button
          onClick={() => openForm(null)}
          style={{ border: "none", cursor: "pointer", background: C.orange, color: "#fff", fontFamily: font, fontSize: 14, fontWeight: 600, padding: "11px 20px", borderRadius: 8 }}
        >
          + Add Photo
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
        {shown.map((p) => (
          <div key={p._id} style={{ ...cardBase, overflow: "hidden" }}>
            <img src={showImage(p.image)} alt={p.title} style={{ width: "100%", height: 150, objectFit: "cover", display: "block" }} />
            <div style={{ padding: "10px 12px" }}>
              <div style={{ fontWeight: 600, fontSize: 14, color: C.navy, minHeight: 20 }}>{p.title || "Untitled"}</div>
              {p.category && (
                <span style={{ display: "inline-block", marginTop: 6, background: `${C.indigo}1A`, color: C.indigo, fontSize: 12, padding: "2px 10px", borderRadius: 20 }}>
                  {p.category}
                </span>
              )}
              <div style={{ marginTop: 10, display: "flex", gap: 14 }}>
                <button onClick={() => openForm(p)} style={{ border: "none", background: "none", cursor: "pointer", color: C.indigo, fontWeight: 600, fontFamily: font, padding: 0 }}>Edit</button>
                <button onClick={() => deletePhoto(p._id)} style={{ border: "none", background: "none", cursor: "pointer", color: C.red, fontWeight: 600, fontFamily: font, padding: 0 }}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {shown.length === 0 && (
        <div style={{ ...cardBase, padding: 24, textAlign: "center", color: C.muted }}>Koi photo nahi mili</div>
      )}

      {showForm && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(31,27,122,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: 16 }}>
          <form onSubmit={savePhoto} style={{ ...cardBase, width: 520, maxWidth: "100%", maxHeight: "90vh", overflow: "auto", padding: "24px 28px" }}>
            <h2 style={{ margin: "0 0 18px", fontSize: 20, color: C.navy }}>{editId ? "Edit Photo" : "Add Photo"}</h2>
            <div style={{ display: "grid", gap: 14 }}>
              <div>
                <label style={labelStyle}>Title</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Free health camp, Lucknow" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Category</label>
                <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Camp, Event, Hospital..." style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Photo*</label>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  {form.image && <img src={showImage(form.image)} alt="" style={{ width: 96, height: 64, borderRadius: 6, objectFit: "cover" }} />}
                  <input type="file" accept="image/*" onChange={chooseImage} />
                  {uploading && <span style={{ fontSize: 13, color: C.muted }}>Uploading...</span>}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 20 }}>
              <button type="button" onClick={() => setShowForm(false)} style={{ cursor: "pointer", background: "#fff", border: `1px solid ${C.line}`, fontFamily: font, fontSize: 14, fontWeight: 600, padding: "10px 22px", borderRadius: 8 }}>
                Cancel
              </button>
              <button type="submit" disabled={uploading || saving} style={{ cursor: "pointer", border: "none", background: C.indigo, color: "#fff", fontFamily: font, fontSize: 14, fontWeight: 600, padding: "10px 26px", borderRadius: 8, opacity: uploading || saving ? 0.6 : 1 }}>
                {saving ? "Saving..." : "Save Photo"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
