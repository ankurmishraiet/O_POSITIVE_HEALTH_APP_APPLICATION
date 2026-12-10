import { useEffect, useState } from "react";
import { C, font, cardBase } from "../../theme";
import uploadImage, { showImage } from "../../uploadImage";
import { adminRequest, uploadVideo } from "../../services/adminApi";

const emptyForm = { title: "", category: "", mediaType: "video", image: "", thumbnail: "" };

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
    setForm(
      photo
        ? {
            title: photo.title,
            category: photo.category,
            mediaType: photo.mediaType || "image",
            image: photo.image,
            thumbnail: photo.thumbnail || "",
          }
        : emptyForm
    );
    setEditId(photo?._id || null);
    setShowForm(true);
  };

  const chooseFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      if (form.mediaType === "video") {
        const { url, thumbnail } = await uploadVideo(file);
        setForm((prev) => ({ ...prev, image: url, thumbnail }));
      } else {
        const url = await uploadImage(file);
        if (url) setForm((prev) => ({ ...prev, image: url, thumbnail: "" }));
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const savePhoto = async (e) => {
    e.preventDefault();
    if (!form.image) {
      alert(form.mediaType === "video" ? "Please upload a video" : "Please upload a photo");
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
    if (!window.confirm("Delete this item?")) return;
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
          placeholder="Search by title or category..."
          style={{ ...inputStyle, width: 320 }}
        />
        <button
          onClick={() => openForm(null)}
          style={{ border: "none", cursor: "pointer", background: C.orange, color: "#fff", fontFamily: font, fontSize: 14, fontWeight: 600, padding: "11px 20px", borderRadius: 8 }}
        >
          + Add Video / Photo
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
        {shown.map((p) => (
          <div key={p._id} style={{ ...cardBase, overflow: "hidden" }}>
            {p.mediaType === "video" ? (
              <video src={p.image} poster={p.thumbnail} controls preload="none" style={{ width: "100%", height: 150, objectFit: "cover", display: "block", background: "#000" }} />
            ) : (
              <img src={showImage(p.image)} alt={p.title} style={{ width: "100%", height: 150, objectFit: "cover", display: "block" }} />
            )}
            <div style={{ padding: "10px 12px" }}>
              <div style={{ fontWeight: 600, fontSize: 14, color: C.navy, minHeight: 20 }}>{p.title || "Untitled"}</div>
              <span style={{ display: "inline-block", marginTop: 6, marginRight: 6, background: `${C.orange}22`, color: C.orange, fontSize: 12, padding: "2px 10px", borderRadius: 20 }}>
                {p.mediaType === "video" ? "Video" : "Photo"}
              </span>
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
        <div style={{ ...cardBase, padding: 24, textAlign: "center", color: C.muted }}>Nothing found</div>
      )}

      {showForm && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(31,27,122,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: 16 }}>
          <form onSubmit={savePhoto} style={{ ...cardBase, width: 520, maxWidth: "100%", maxHeight: "90vh", overflow: "auto", padding: "24px 28px" }}>
            <h2 style={{ margin: "0 0 18px", fontSize: 20, color: C.navy }}>{editId ? "Edit" : "Add Video / Photo"}</h2>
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
                <label style={labelStyle}>Type</label>
                <div style={{ display: "flex", gap: 8 }}>
                  {[["video", "Video"], ["image", "Photo"]].map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setForm({ ...form, mediaType: value, image: "", thumbnail: "" })}
                      style={{
                        cursor: "pointer",
                        border: `1px solid ${form.mediaType === value ? C.indigo : C.line}`,
                        background: form.mediaType === value ? C.indigo : "#fff",
                        color: form.mediaType === value ? "#fff" : C.text,
                        fontFamily: font,
                        fontSize: 13,
                        fontWeight: 600,
                        padding: "8px 18px",
                        borderRadius: 20,
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label style={labelStyle}>{form.mediaType === "video" ? "Video file* (max 50 MB)" : "Photo*"}</label>
                <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                  {form.image &&
                    (form.mediaType === "video" ? (
                      <video src={form.image} poster={form.thumbnail} controls style={{ width: 200, height: 112, borderRadius: 6, background: "#000" }} />
                    ) : (
                      <img src={showImage(form.image)} alt="" style={{ width: 96, height: 64, borderRadius: 6, objectFit: "cover" }} />
                    ))}
                  <input type="file" accept={form.mediaType === "video" ? "video/*" : "image/*"} onChange={chooseFile} disabled={uploading} />
                  {uploading && (
                    <span style={{ fontSize: 13, color: C.muted }}>
                      {form.mediaType === "video" ? "Uploading video, this can take 1-2 minutes..." : "Uploading..."}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 20 }}>
              <button type="button" onClick={() => setShowForm(false)} style={{ cursor: "pointer", background: "#fff", border: `1px solid ${C.line}`, fontFamily: font, fontSize: 14, fontWeight: 600, padding: "10px 22px", borderRadius: 8 }}>
                Cancel
              </button>
              <button type="submit" disabled={uploading || saving} style={{ cursor: "pointer", border: "none", background: C.indigo, color: "#fff", fontFamily: font, fontSize: 14, fontWeight: 600, padding: "10px 26px", borderRadius: 8, opacity: uploading || saving ? 0.6 : 1 }}>
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
