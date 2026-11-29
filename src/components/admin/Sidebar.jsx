
import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { C } from "../../theme";
import { listAppointments } from "../../services/appointmentApi";

const menu = [
  ["Dashboard", "/admin/dashboard"],
  ["Service Management", "/admin/services"], // NEW
  ["Patients", "/admin/patients"],
  ["Appointments", "/admin/appointments"],
  ["Appointment Requests", "/admin/appointment-requests"],
  ["Insurance Applications", "/admin/insurance"],
  ["Medical Loan Applications", "/admin/medical-loan"],
  ["Community", "/admin/community"],
  ["Feedback", "/admin/feedback"],
  ["Conditions", "/admin/conditions"],
  ["Reports", "/admin/reports"],
  ["Pharmacy", "/admin/pharmacy"],
  ["Locations", "/admin/locations"],
  ["Notifications", "/admin/notifications"],
    ["Doctors", "/admin/doctors"],
  ["Hospitals", "/admin/hospitals"],
  ["Videos", "/admin/videos"],
  ["Articles", "/admin/articles"],
    ["Feedback", "/admin/feedback"],
];

export default function Sidebar() {
  const [pending, setPending] = useState(0);
  const location = useLocation();

  // Refresh pending appointment count on every page change
  useEffect(() => {
    listAppointments("pending")
      .then((rows) => setPending(rows.length))
      .catch(() => setPending(0));
  }, [location.pathname]);

  return (
    <aside
      style={{
        width: 240,
        flexShrink: 0,
        background: "#fff",
        boxShadow: "2px 0 16px rgba(31,27,122,0.06)",
        padding: "18px 14px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Logo / Branding */}
      <div
        style={{
          textAlign: "center",
          paddingBottom: 14,
          borderBottom: `1px solid ${C.line}`,
          marginBottom: 18,
        }}
      >
        <div
          style={{
            fontSize: 18,
            fontWeight: 700,
            color: C.indigo,
          }}
        >
          <span style={{ color: C.orange }}>O</span> Positive Health
        </div>

        <div
          style={{
            fontSize: 11,
            color: C.orange,
            letterSpacing: 2,
            marginTop: 2,
          }}
        >
          CARE BEFORE CURE
        </div>
      </div>

      {/* Sidebar Menu */}
      {menu.map(([label, to]) => (
        <NavLink
          key={to}
          to={to}
          style={({ isActive }) => ({
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "11px 16px",
            marginBottom: 6,
            borderRadius: 6,
            fontSize: 14,
            textDecoration: "none",

            background: isActive
              ? `linear-gradient(135deg, ${C.indigo}, ${C.navy})`
              : "transparent",

            color: isActive ? "#fff" : C.text,

            boxShadow: isActive
              ? `0 4px 14px ${C.indigo}66`
              : "none",

            fontWeight: isActive ? 500 : 400,
          })}
        >
          <span>{label}</span>

          {/* Pending Appointment Badge */}
          {to === "/admin/appointment-requests" &&
            pending > 0 && (
              <span
                style={{
                  background: C.orange,
                  color: "#fff",
                  fontSize: 11,
                  fontWeight: 700,
                  minWidth: 20,
                  height: 20,
                  borderRadius: 10,
                  padding: "0 6px",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {pending}
              </span>
            )}
        </NavLink>
      ))}

      {/* Support Section */}
      <div
        style={{
          marginTop: "auto",
          padding: 14,
          borderRadius: 8,
          background: `${C.orange}18`,
          fontSize: 12,
          color: C.muted,
        }}
      >
        <b style={{ color: C.orange }}>Need help?</b>

        <div style={{ marginTop: 4 }}>
          Contact support for setup and training.
        </div>
      </div>
    </aside>
  );
}
