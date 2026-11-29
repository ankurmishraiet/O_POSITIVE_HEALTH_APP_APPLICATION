import React, { useEffect, useMemo, useState } from "react";
import {
  Stethoscope,
  FileText,
  ClipboardList,
  HandCoins,
  ShieldCheck,
  Users,
  LayoutGrid,
  LayoutDashboard,
  Building2,
  PlayCircle,
  HeartPulse,
  Pill,
  FlaskConical,
  Ambulance,
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  X,
  Check,
  Menu,
  ExternalLink,
  MessageCircle,
  Smartphone,
  FileCode,
  EyeOff,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
  Save,
} from "lucide-react";

import { api } from "../../services/serviceApi";
import { parseContent } from "./parseContent";

/* ------------------------------------------------------------------ */
/*  SIDEBAR MENU: edit the `to` paths to match your admin routes       */
/* ------------------------------------------------------------------ */
const NAV_ITEMS = [
  { label: "Dashboard", to: "/admin", icon: LayoutDashboard },
  { label: "App Services", to: "/admin/services", icon: LayoutGrid, active: true },
  { label: "Hospitals", to: "/admin/hospitals", icon: Building2 },
  { label: "Videos", to: "/admin/videos", icon: PlayCircle },
  { label: "Community", to: "/admin/community", icon: Users },
];

const ICONS = {
  doctor: Stethoscope,
  records: FileText,
  opinion: ClipboardList,
  loan: HandCoins,
  insurance: ShieldCheck,
  community: Users,
  apps: LayoutGrid,
  heart: HeartPulse,
  pharmacy: Pill,
  lab: FlaskConical,
  ambulance: Ambulance,
};

const ACTIONS = {
  external_link: "Open website link",
  whatsapp: "Call on WhatsApp",
  native_screen: "Open app screen",
  dynamic_page: "Custom page",
};

const ACTION_ICONS = {
  external_link: ExternalLink,
  whatsapp: MessageCircle,
  native_screen: Smartphone,
  dynamic_page: FileCode,
};

const empty = {
  title: "",
  slug: "",
  description: "",
  iconKey: "apps",
  iconUrl: "",
  actionType: "external_link",
  url: "",
  phone: "",
  ctaLabel: "",
  screen: "",
  pageContent: "",
  isActive: true,
};

const slugify = (s) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// old records saved as "video_call" are shown as WhatsApp
const normalize = (s) =>
  s.actionType === "video_call" ? { ...s, actionType: "whatsapp" } : s;

const css = `
/* ---------- Layout with sidebar ---------- */
.admin-shell {
  display:flex;
  min-height:100vh;
  background:#F5F7FB;
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}
.admin-main { flex:1; min-width:0; }

.admin-sidebar {
  width:250px;
  flex-shrink:0;
  background:#123D83;
  color:#fff;
  display:flex;
  flex-direction:column;
  position:sticky;
  top:0;
  height:100vh;
  padding:22px 14px;
  z-index:10000;
}
.sb-brand {
  display:flex;align-items:center;gap:11px;
  padding:4px 10px 22px;
  border-bottom:1px solid #ffffff22;
  margin-bottom:18px;
}
.sb-brand-icon {
  width:40px;height:40px;border-radius:12px;
  background:#ffffff1f;
  display:flex;align-items:center;justify-content:center;
}
.sb-brand strong { display:block;font-size:15px;font-weight:750;letter-spacing:-.2px; }
.sb-brand small { font-size:11px;color:#B7C8E6; }
.sb-label {
  font-size:10px;font-weight:700;letter-spacing:.8px;
  color:#8FA9D6;padding:0 12px 8px;text-transform:uppercase;
}
.sb-nav { display:flex;flex-direction:column;gap:4px; }
.sb-nav a {
  display:flex;align-items:center;gap:12px;
  padding:11px 12px;border-radius:10px;
  color:#D6E2F6;text-decoration:none;
  font-size:13px;font-weight:600;
  transition:background .2s,color .2s;
}
.sb-nav a:hover { background:#ffffff14;color:#fff; }
.sb-nav a.active { background:#ffffff26;color:#fff; }
.sb-footer {
  margin-top:auto;
  padding:14px 12px 0;
  border-top:1px solid #ffffff22;
  font-size:11px;color:#8FA9D6;
}
.sb-toggle { display:none; }
.sb-overlay { display:none; }

/* ---------- Page ---------- */
.service-page {
  min-height: 100vh;
  background: #F5F7FB;
  padding: 30px;
  color: #172B4D;
}
.service-page * { box-sizing: border-box; }
.service-top {
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:20px;
  margin-bottom:28px;
  flex-wrap:wrap;
}
.service-heading { display:flex; align-items:center; gap:13px; }
.service-heading-icon {
  width:52px;height:52px;border-radius:15px;
  background:#E7F2FC;color:#087BC1;
  display:flex;align-items:center;justify-content:center;
}
.service-heading h1 { font-size:25px;font-weight:750;margin:0 0 5px;letter-spacing:-.6px; }
.service-heading p { font-size:13px;color:#7A879B;margin:0; }
.s-btn {
  display:inline-flex;align-items:center;justify-content:center;gap:9px;
  border:1px solid #E5EAF1;background:white;color:#34445E;
  padding:10px 15px;border-radius:9px;font-size:13px;font-weight:600;
  cursor:pointer;transition:all .2s;
}
.s-btn:hover { transform:translateY(-1px);box-shadow:0 5px 14px #123d8315; }
.s-btn:disabled { opacity:.55;cursor:not-allowed;transform:none; }
.s-primary { background:#123D83;color:white;border-color:#123D83; }
.s-primary:hover { background:#0D326E; }
.s-danger { color:#EF4653;border-color:#FCE1E3;background:#FFF7F7; }
.s-icon-btn {
  width:34px;height:34px;border:1px solid #E8EDF4;border-radius:8px;
  background:white;color:#64748B;display:inline-flex;align-items:center;
  justify-content:center;cursor:pointer;transition:.2s;
}
.s-icon-btn:hover { background:#EAF3FC;color:#087BC1;border-color:#C9E0F5; }
.s-icon-btn:disabled { opacity:.3;cursor:not-allowed; }
.s-stats {
  display:grid;grid-template-columns:repeat(4,minmax(0,1fr));
  gap:17px;margin-bottom:26px;
}
.s-stat {
  background:white;border:1px solid #E8EDF4;border-radius:13px;
  padding:19px;display:flex;align-items:center;gap:14px;
  box-shadow:0 2px 10px rgba(31,45,80,.025);
}
.s-stat-icon {
  width:44px;height:44px;border-radius:12px;
  display:flex;align-items:center;justify-content:center;flex-shrink:0;
}
.s-stat small { display:block;color:#8792A5;font-size:12px;margin-bottom:5px; }
.s-stat strong { font-size:24px;font-weight:750;color:#172B4D; }
.s-toolbar {
  display:flex;align-items:center;justify-content:space-between;
  gap:13px;flex-wrap:wrap;margin-bottom:17px;
}
.s-search {
  display:flex;align-items:center;gap:10px;background:white;
  border:1px solid #E5EAF1;border-radius:9px;padding:0 13px;
  height:43px;flex:1;max-width:360px;color:#8491A5;
}
.s-search input { border:none;outline:none;width:100%;font-size:13px;color:#172B4D;background:transparent; }
.s-filters { display:flex;align-items:center;gap:7px;flex-wrap:wrap; }
.s-filter {
  border:1px solid #E5EAF1;background:white;color:#64748B;
  padding:9px 14px;border-radius:8px;font-size:12px;font-weight:600;
  cursor:pointer;transition:.2s;
}
.s-filter.active { background:#EAF3FC;border-color:#BBD9F2;color:#123D83; }
.s-results { font-size:12px;color:#8792A5;margin-bottom:12px; }
.s-grid {
  display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:17px;
}
.s-card {
  background:white;border:1px solid #E8EDF4;border-radius:13px;
  padding:19px;transition:all .22s;min-width:0;
}
.s-card:hover { transform:translateY(-3px);box-shadow:0 9px 25px rgba(30,55,100,.07);border-color:#D7E5F3; }
.s-card-top { display:flex;justify-content:space-between;align-items:flex-start;gap:12px; }
.s-service-icon {
  width:49px;height:49px;border-radius:13px;background:#EAF3FC;
  display:flex;align-items:center;justify-content:center;color:#087BC1;
  overflow:hidden;flex-shrink:0;
}
.s-service-icon img { width:100%;height:100%;object-fit:cover; }
.s-status {
  display:inline-flex;align-items:center;gap:6px;padding:5px 9px;
  border-radius:20px;font-size:10px;font-weight:700;white-space:nowrap;
}
.s-status.active { background:#ECF8EE;color:#27964C; }
.s-status.inactive { background:#FFF0F0;color:#D94B54; }
.s-dot { width:6px;height:6px;border-radius:50%;background:currentColor; }
.s-card h3 { font-size:16px;font-weight:700;margin:17px 0 6px; }
.s-card-desc {
  font-size:12px;color:#8491A5;line-height:1.6;
  min-height:38px;margin:0 0 14px;
  overflow-wrap:anywhere;
}
.s-card-meta {
  display:flex;align-items:center;justify-content:space-between;
  gap:8px;border-top:1px solid #F0F2F6;padding-top:13px;
}
.s-action-label { display:flex;align-items:center;gap:7px;color:#60718A;font-size:11px;font-weight:600; }
.s-card-actions { display:flex;align-items:center;gap:6px; }
.s-card-bottom { display:flex;align-items:center;justify-content:space-between;margin-top:14px; }
.s-toggle {
  width:39px;height:22px;border:0;border-radius:20px;
  padding:3px;background:#D5DBE5;cursor:pointer;transition:.2s;
}
.s-toggle.on { background:#36AD69; }
.s-toggle span {
  display:block;width:16px;height:16px;background:white;border-radius:50%;
  transition:.2s;box-shadow:0 1px 3px #0002;
}
.s-toggle.on span { transform:translateX(17px); }
.s-order { display:flex;gap:5px; }
.s-modal-overlay {
  position:fixed;inset:0;background:rgba(13,28,54,.52);
  display:flex;align-items:center;justify-content:center;
  z-index:20000;padding:18px;backdrop-filter:blur(4px);
}
.s-modal {
  background:white;width:100%;max-width:610px;max-height:92vh;
  overflow-y:auto;border-radius:16px;box-shadow:0 20px 70px #10234435;
  animation:sModalIn .2s ease-out;
}
@keyframes sModalIn {
  from { opacity:0;transform:translateY(12px) scale(.99); }
  to { opacity:1;transform:translateY(0) scale(1); }
}
.s-modal-header {
  display:flex;justify-content:space-between;align-items:center;
  padding:22px 25px;border-bottom:1px solid #EDF0F5;
  position:sticky;top:0;background:white;z-index:2;
}
.s-modal-header h2 { margin:0;font-size:19px;font-weight:750; }
.s-modal-header p { margin:5px 0 0;font-size:12px;color:#8491A5; }
.s-modal-body { padding:23px 25px; }
.s-field { display:flex;flex-direction:column;gap:7px;margin-bottom:17px;min-width:0; }
.s-field label { font-size:12px;font-weight:650;color:#34445E; }
.s-field input,.s-field textarea,.s-field select {
  width:100%;border:1px solid #DFE5EE;border-radius:8px;
  background:#fff;padding:11px 12px;font-size:13px;color:#172B4D;
  outline:none;transition:.2s;font-family:inherit;
}
.s-field input:focus,.s-field textarea:focus,.s-field select:focus {
  border-color:#087BC1;box-shadow:0 0 0 3px #087BC115;
}
.s-field textarea { resize:vertical;line-height:1.6; }
.s-field input::placeholder,.s-field textarea::placeholder { color:#ADB7C6; }
.s-field-row { display:grid;grid-template-columns:1fr 1fr;gap:15px; }
.s-preview {
  background:#F5F8FC;border:1px solid #E6EDF5;border-radius:10px;
  padding:14px;display:flex;align-items:center;gap:12px;margin-bottom:19px;
}
.s-preview small { color:#8491A5;font-size:11px;display:block;margin-bottom:4px; }
.s-preview strong { font-size:14px; }
.s-check {
  display:flex;align-items:center;gap:10px;padding:13px;
  background:#F7F9FC;border-radius:9px;margin-bottom:18px;
}
.s-check input { width:16px;height:16px;accent-color:#087BC1; }
.s-check label { font-size:12px;font-weight:600;color:#34445E;cursor:pointer; }
.s-modal-footer {
  display:flex;justify-content:flex-end;gap:10px;padding:17px 25px;
  border-top:1px solid #EDF0F5;background:white;
  position:sticky;bottom:0;
}
.s-alert {
  padding:12px 14px;border-radius:9px;background:#FFF0F0;
  border:1px solid #FAD8DB;color:#C83E49;font-size:12px;
  display:flex;align-items:center;gap:9px;margin-bottom:16px;
}
.s-empty {
  background:white;border:1px dashed #D7E1ED;border-radius:14px;
  padding:55px 20px;text-align:center;grid-column:1/-1;
}
.s-empty-icon {
  width:58px;height:58px;background:#EAF3FC;color:#087BC1;
  display:flex;align-items:center;justify-content:center;
  margin:0 auto 15px;border-radius:16px;
}
.s-empty h3 { margin:0 0 7px;font-size:16px; }
.s-empty p { color:#8792A5;font-size:12px;margin:0 0 17px; }
.s-loader {
  display:flex;align-items:center;justify-content:center;
  gap:10px;padding:65px;color:#8491A5;font-size:13px;
}
.s-spin { animation:sSpin 1s linear infinite; }
@keyframes sSpin { to { transform:rotate(360deg); } }
.s-error-banner {
  display:flex;justify-content:space-between;align-items:center;gap:10px;
  background:#FFF1F1;color:#C83E49;padding:12px 15px;
  border:1px solid #F8DADB;border-radius:9px;margin-bottom:18px;font-size:12px;
}
.s-error-banner button { border:0;background:none;color:inherit;cursor:pointer; }

@media(max-width:1100px) {
  .s-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .s-stats { grid-template-columns:repeat(2,minmax(0,1fr)); }
}

/* Tablet / mobile: sidebar slides in from the left */
@media(max-width:900px) {
  .admin-sidebar {
    position:fixed;left:0;top:0;
    transform:translateX(-100%);
    transition:transform .25s ease;
    box-shadow:0 0 40px #0003;
  }
  .admin-sidebar.open { transform:translateX(0); }
  .sb-overlay.open {
    display:block;position:fixed;inset:0;
    background:rgba(13,28,54,.45);z-index:9999;
  }
  .sb-toggle { display:inline-flex; }
}

@media(max-width:650px) {
  .service-page { padding:17px 13px; }
  .service-heading h1 { font-size:21px; }
  .s-grid { grid-template-columns:1fr; }
  .s-stats { gap:9px; }
  .s-stat { padding:12px;gap:9px; }
  .s-stat-icon { width:36px;height:36px; }
  .s-stat strong { font-size:20px; }
  .s-stat small { font-size:10px; }
  .s-toolbar { align-items:stretch; }
  .s-search { max-width:none;flex-basis:100%; }
  .s-field-row { grid-template-columns:1fr;gap:0; }
  .s-modal-body { padding:18px; }
  .s-modal-header { padding:17px 18px; }
  .s-modal-footer { padding:14px 18px; }
}
`;

/* ------------------------------------------------------------------ */
/*  Sidebar                                                            */
/* ------------------------------------------------------------------ */
function Sidebar({ open, onClose }) {
  return (
    <>
      <div className={`sb-overlay ${open ? "open" : ""}`} onClick={onClose} />

      <aside className={`admin-sidebar ${open ? "open" : ""}`}>
        <div className="sb-brand">
          <div className="sb-brand-icon">
            <HeartPulse size={22} />
          </div>
          <div>
            <strong>O+ Health</strong>
            <small>Admin Panel</small>
          </div>
        </div>

        <div className="sb-label">Menu</div>
        <nav className="sb-nav">
          {NAV_ITEMS.map(({ label, to, icon: Icon, active }) => (
            <a key={to} href={to} className={active ? "active" : ""}>
              <Icon size={18} />
              {label}
            </a>
          ))}
        </nav>

        <div className="sb-footer">Manage your mobile app content</div>
      </aside>
    </>
  );
}

function ServiceIcon({ iconKey, iconUrl, size = 23 }) {
  const Icon = ICONS[iconKey] || LayoutGrid;

  return (
    <div className="s-service-icon">
      {iconUrl ? (
        <img
          src={iconUrl}
          alt={iconKey}
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      ) : (
        <Icon size={size} strokeWidth={1.8} />
      )}
    </div>
  );
}

/* Shows the admin how the paragraph will look inside the mobile app */
function ContentPreview({ text }) {
  const blocks = parseContent(text);
  if (!blocks.length) return null;

  return (
    <div className="s-preview" style={{ display: "block" }}>
      <small>How it will look in the app</small>
      {blocks.map((b, i) =>
        b.type === "h" ? (
          <h4 key={i} style={{ margin: "10px 0 4px", fontSize: 14 }}>
            {b.text}
          </h4>
        ) : b.type === "ul" ? (
          <ul key={i} style={{ margin: "6px 0", paddingLeft: 18, fontSize: 12 }}>
            {b.items.map((x, j) => (
              <li key={j}>{x}</li>
            ))}
          </ul>
        ) : (
          <p key={i} style={{ margin: "6px 0", fontSize: 12, lineHeight: 1.6 }}>
            {b.text}
          </p>
        )
      )}
    </div>
  );
}

function ServiceForm({ initial, onSave, onCancel }) {
  const [f, setF] = useState({ ...empty, ...normalize(initial) });
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (key, value) => {
    setF((p) => ({ ...p, [key]: value }));
  };

  // when switching type, clear the link for types that don't use it
  const changeAction = (type) => {
    setF((p) => ({
      ...p,
      actionType: type,
      url: type === "whatsapp" || type === "native_screen" ? "" : p.url,
    }));
  };

  const save = async (e) => {
    e.preventDefault();
    setErr("");

    try {
      setSaving(true);

      if (f._id) {
        await api.update(f._id, f);
      } else {
        await api.create(f);
      }

      onSave();
    } catch (e) {
      setErr(e.message || "Unable to save service.");
    } finally {
      setSaving(false);
    }
  };

  const PreviewIcon = ICONS[f.iconKey] || LayoutGrid;

  return (
    <div
      className="s-modal-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onCancel();
      }}
    >
      <form className="s-modal" onSubmit={save}>
        <div className="s-modal-header">
          <div>
            <h2>{f._id ? "Edit Service" : "Add New Service"}</h2>
            <p>Configure how this service appears in your mobile app.</p>
          </div>

          <button
            type="button"
            className="s-icon-btn"
            onClick={onCancel}
            disabled={saving}
            aria-label="Close"
          >
            <X size={19} />
          </button>
        </div>

        <div className="s-modal-body">
          {err && (
            <div className="s-alert">
              <AlertCircle size={17} />
              {err}
            </div>
          )}

          <div className="s-preview">
            <div className="s-service-icon">
              {f.iconUrl ? (
                <img src={f.iconUrl} alt="Preview" />
              ) : (
                <PreviewIcon size={25} />
              )}
            </div>
            <div>
              <small>Live preview</small>
              <strong>{f.title || "Your Service Name"}</strong>
              <div style={{ fontSize: 11, color: "#8491A5", marginTop: 4 }}>
                {f.description || "Service description will appear here"}
              </div>
            </div>
          </div>

          <div className="s-field">
            <label>Service Title *</label>
            <input
              value={f.title}
              onChange={(e) => {
                const value = e.target.value;
                set("title", value);
                if (!f._id) set("slug", slugify(value));
              }}
              placeholder="e.g. Doctor Consultation"
              required
            />
          </div>

          <div className="s-field">
            <label>Service Slug *</label>
            <input
              value={f.slug}
              onChange={(e) => set("slug", slugify(e.target.value))}
              placeholder="doctor-consultation"
              required
            />
            <small style={{ color: "#8491A5", fontSize: 10 }}>
              Unique URL-friendly identifier for this service.
            </small>
          </div>

          <div className="s-field">
            <label>Description</label>
            <textarea
              rows={3}
              value={f.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Write a short description about this service..."
            />
          </div>

          <div className="s-field-row">
            <div className="s-field">
              <label>Choose Icon</label>
              <select
                value={f.iconKey}
                onChange={(e) => set("iconKey", e.target.value)}
              >
                {Object.keys(ICONS).map((i) => (
                  <option key={i} value={i}>
                    {i.charAt(0).toUpperCase() + i.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div className="s-field">
              <label>Custom Icon URL</label>
              <input
                value={f.iconUrl}
                onChange={(e) => set("iconUrl", e.target.value)}
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="s-field">
            <label>On Tap Action *</label>
            <select
              value={f.actionType}
              onChange={(e) => changeAction(e.target.value)}
            >
              {Object.entries(ACTIONS).map(([key, value]) => (
                <option key={key} value={key}>
                  {value}
                </option>
              ))}
            </select>
          </div>

          {f.actionType === "external_link" && (
            <div className="s-field">
              <label>Website URL *</label>
              <input
                type="url"
                value={f.url}
                onChange={(e) => set("url", e.target.value)}
                placeholder="https://example.com"
                required
              />
            </div>
          )}

          {f.actionType === "native_screen" && (
            <div className="s-field">
              <label>App Screen Path *</label>
              <input
                value={f.screen}
                onChange={(e) => set("screen", e.target.value)}
                placeholder="/hospitals"
                required
              />
            </div>
          )}

          {f.actionType === "whatsapp" && (
            <div className="s-field-row">
              <div className="s-field">
                <label>WhatsApp Number * (with country code)</label>
                <input
                  value={f.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  placeholder="919876543210"
                  required
                />
              </div>
              <div className="s-field">
                <label>Button Label</label>
                <input
                  value={f.ctaLabel}
                  onChange={(e) => set("ctaLabel", e.target.value)}
                  placeholder="Call on WhatsApp"
                />
              </div>
            </div>
          )}

          {(f.actionType === "dynamic_page" || f.actionType === "whatsapp") && (
            <>
              <div className="s-field">
                <label>
                  Page Paragraph{" "}
                  {f.actionType === "dynamic_page" ? "*" : "(optional)"}
                </label>
                <textarea
                  rows={9}
                  value={f.pageContent}
                  onChange={(e) => set("pageContent", e.target.value)}
                  placeholder={
                    "# Heading\n\nWrite your paragraph here...\n\n- Point one\n- Point two"
                  }
                  required={f.actionType === "dynamic_page"}
                />
                <small style={{ color: "#8491A5", fontSize: 10 }}>
                  Just type plain text. Blank line = new paragraph · "# Title" =
                  heading · "- item" = bullet point. It is styled automatically
                  in the app.
                </small>
              </div>

              <ContentPreview text={f.pageContent} />
            </>
          )}

          {f.actionType === "dynamic_page" && (
            <div className="s-field-row">
              <div className="s-field">
                <label>Button Link (optional)</label>
                <input
                  type="url"
                  value={f.url}
                  onChange={(e) => set("url", e.target.value)}
                  placeholder="https://apply.example.com"
                />
              </div>
              <div className="s-field">
                <label>Button Label</label>
                <input
                  value={f.ctaLabel}
                  onChange={(e) => set("ctaLabel", e.target.value)}
                  placeholder="Apply now"
                />
              </div>
            </div>
          )}

          <div className="s-check">
            <input
              id="service-active"
              type="checkbox"
              checked={f.isActive}
              onChange={(e) => set("isActive", e.target.checked)}
            />
            <label htmlFor="service-active">
              Show this service in the mobile application
            </label>
          </div>
        </div>

        <div className="s-modal-footer">
          <button
            type="button"
            className="s-btn"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>

          <button type="submit" className="s-btn s-primary" disabled={saving}>
            {saving ? (
              <LoaderCircle size={16} className="s-spin" />
            ) : (
              <Save size={16} />
            )}
            {saving ? "Saving..." : f._id ? "Update Service" : "Save Service"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function AdminService() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const data = await api.list();
      setItems(Array.isArray(data) ? data.map(normalize) : []);
      setErr("");
    } catch (e) {
      setErr(e.message || "Unable to load services.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(
    () => ({
      total: items.length,
      active: items.filter((s) => s.isActive).length,
      inactive: items.filter((s) => !s.isActive).length,
      custom: items.filter((s) => s.actionType === "dynamic_page").length,
    }),
    [items]
  );

  const filtered = useMemo(() => {
    return items.filter((s) => {
      const matchesSearch =
        s.title?.toLowerCase().includes(search.toLowerCase()) ||
        s.slug?.toLowerCase().includes(search.toLowerCase()) ||
        s.description?.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" ||
        (filter === "active" && s.isActive) ||
        (filter === "inactive" && !s.isActive);

      return matchesSearch && matchesFilter;
    });
  }, [items, search, filter]);

  const move = async (i, d) => {
    const next = [...items];
    const j = i + d;

    if (j < 0 || j >= next.length) return;

    [next[i], next[j]] = [next[j], next[i]];
    setItems(next);

    try {
      await api.reorder(next.map((x) => x._id));
    } catch (e) {
      setErr(e.message || "Unable to reorder services.");
      load();
    }
  };

  const toggle = async (s) => {
    try {
      await api.update(s._id, {
        ...s,
        isActive: !s.isActive,
      });

      setItems((prev) =>
        prev.map((item) =>
          item._id === s._id ? { ...item, isActive: !item.isActive } : item
        )
      );
    } catch (e) {
      setErr(e.message || "Unable to update service status.");
    }
  };

  const del = async (s) => {
    if (window.confirm(`Are you sure you want to delete "${s.title}"?`)) {
      try {
        await api.remove(s._id);
        setItems((prev) => prev.filter((item) => item._id !== s._id));
      } catch (e) {
        setErr(e.message || "Unable to delete service.");
      }
    }
  };

  // text shown at the right side of each card
  const targetLabel = (s) =>
    s.url ||
    s.screen ||
    (s.actionType === "whatsapp" && s.phone ? `+${s.phone}` : "") ||
    (s.actionType === "dynamic_page" ? "Custom page" : "—");

  return (
    <>
      <style>{css}</style>

      <div className="admin-shell">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="admin-main">
          <div className="service-page">
            {/* HEADER */}
            <header className="service-top">
              <div className="service-heading">
                <button
                  className="s-icon-btn sb-toggle"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Open menu"
                >
                  <Menu size={19} />
                </button>

                <div className="service-heading-icon">
                  <HeartPulse size={27} />
                </div>
                <div>
                  <h1>App Services</h1>
                  <p>Manage and organize services available in your mobile app.</p>
                </div>
              </div>

              <div style={{ display: "flex", gap: 9 }}>
                <button className="s-btn" onClick={load} disabled={loading}>
                  <RefreshCw size={15} className={loading ? "s-spin" : ""} />
                  Refresh
                </button>

                <button
                  className="s-btn s-primary"
                  onClick={() => setEditing({ ...empty })}
                >
                  <Plus size={17} />
                  Add Service
                </button>
              </div>
            </header>

            {/* ERROR */}
            {err && (
              <div className="s-error-banner">
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <AlertCircle size={17} />
                  {err}
                </span>
                <button onClick={() => setErr("")}>
                  <X size={17} />
                </button>
              </div>
            )}

            {/* STATISTICS */}
            <section className="s-stats">
              <div className="s-stat">
                <div
                  className="s-stat-icon"
                  style={{ background: "#EAF3FC", color: "#087BC1" }}
                >
                  <LayoutGrid size={21} />
                </div>
                <div>
                  <small>Total Services</small>
                  <strong>{stats.total}</strong>
                </div>
              </div>

              <div className="s-stat">
                <div
                  className="s-stat-icon"
                  style={{ background: "#EAF8EF", color: "#35A65B" }}
                >
                  <Check size={21} />
                </div>
                <div>
                  <small>Active Services</small>
                  <strong>{stats.active}</strong>
                </div>
              </div>

              <div className="s-stat">
                <div
                  className="s-stat-icon"
                  style={{ background: "#FFF0F0", color: "#EF4653" }}
                >
                  <EyeOff size={21} />
                </div>
                <div>
                  <small>Inactive Services</small>
                  <strong>{stats.inactive}</strong>
                </div>
              </div>

              <div className="s-stat">
                <div
                  className="s-stat-icon"
                  style={{ background: "#F4ECFA", color: "#72259A" }}
                >
                  <FileCode size={21} />
                </div>
                <div>
                  <small>Custom Pages</small>
                  <strong>{stats.custom}</strong>
                </div>
              </div>
            </section>

            {/* SEARCH AND FILTER */}
            <section className="s-toolbar">
              <div className="s-search">
                <Search size={17} />
                <input
                  placeholder="Search services by name or slug..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    style={{
                      border: 0,
                      background: "none",
                      cursor: "pointer",
                      color: "#8491A5",
                    }}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <div className="s-filters">
                {[
                  ["all", "All Services"],
                  ["active", "Active"],
                  ["inactive", "Inactive"],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    className={`s-filter ${filter === key ? "active" : ""}`}
                    onClick={() => setFilter(key)}
                  >
                    {label}
                    {key === "all" && ` (${stats.total})`}
                  </button>
                ))}
              </div>
            </section>

            <div className="s-results">
              Showing <b>{filtered.length}</b> of <b>{items.length}</b> services
            </div>

            {/* SERVICE CARDS */}
            {loading ? (
              <div className="s-loader">
                <LoaderCircle size={21} className="s-spin" />
                Loading services...
              </div>
            ) : (
              <section className="s-grid">
                {filtered.length === 0 ? (
                  <div className="s-empty">
                    <div className="s-empty-icon">
                      <Search size={26} />
                    </div>
                    <h3>No services found</h3>
                    <p>
                      {search
                        ? "Try another search keyword."
                        : "Start by adding your first app service."}
                    </p>
                    {!search && (
                      <button
                        className="s-btn s-primary"
                        onClick={() => setEditing({ ...empty })}
                      >
                        <Plus size={16} />
                        Add Your First Service
                      </button>
                    )}
                  </div>
                ) : (
                  filtered.map((s) => {
                    const originalIndex = items.findIndex(
                      (item) => item._id === s._id
                    );

                    const ActionIcon =
                      ACTION_ICONS[s.actionType] || ExternalLink;

                    return (
                      <article className="s-card" key={s._id}>
                        <div className="s-card-top">
                          <ServiceIcon
                            iconKey={s.iconKey}
                            iconUrl={s.iconUrl}
                          />

                          <span
                            className={`s-status ${
                              s.isActive ? "active" : "inactive"
                            }`}
                          >
                            <span className="s-dot" />
                            {s.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>

                        <h3>{s.title}</h3>
                        <p className="s-card-desc">
                          {s.description || "No description added yet."}
                        </p>

                        <div className="s-card-meta">
                          <div className="s-action-label">
                            <ActionIcon size={15} />
                            {ACTIONS[s.actionType] || s.actionType}
                          </div>
                          <span
                            style={{
                              fontSize: 10,
                              color: "#9AA5B5",
                              maxWidth: "43%",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {targetLabel(s)}
                          </span>
                        </div>

                        <div className="s-card-bottom">
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                            }}
                          >
                            <button
                              className={`s-toggle ${s.isActive ? "on" : ""}`}
                              onClick={() => toggle(s)}
                              title={
                                s.isActive
                                  ? "Deactivate service"
                                  : "Activate service"
                              }
                              aria-label="Toggle service status"
                            >
                              <span />
                            </button>
                            <span style={{ fontSize: 11, color: "#8491A5" }}>
                              {s.isActive ? "Visible in app" : "Hidden from app"}
                            </span>
                          </div>

                          <div className="s-card-actions">
                            <div className="s-order">
                              <button
                                className="s-icon-btn"
                                onClick={() => move(originalIndex, -1)}
                                disabled={originalIndex === 0}
                                title="Move up"
                              >
                                <ArrowUp size={15} />
                              </button>
                              <button
                                className="s-icon-btn"
                                onClick={() => move(originalIndex, 1)}
                                disabled={originalIndex === items.length - 1}
                                title="Move down"
                              >
                                <ArrowDown size={15} />
                              </button>
                            </div>

                            <button
                              className="s-icon-btn"
                              onClick={() => setEditing(s)}
                              title="Edit service"
                            >
                              <Pencil size={15} />
                            </button>

                            <button
                              className="s-icon-btn"
                              style={{ color: "#EF4653" }}
                              onClick={() => del(s)}
                              title="Delete service"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </section>
            )}

            {/* ADD / EDIT MODAL */}
            {editing && (
              <ServiceForm
                key={editing._id || "new-service"}
                initial={editing}
                onCancel={() => setEditing(null)}
                onSave={() => {
                  setEditing(null);
                  load();
                }}
              />
            )}
          </div>
        </main>
      </div>
    </>
  );
}