import React, { useCallback, useEffect, useState } from "react";
import {
  fetchApplications,
  updateApplicationStatus,
  documentUrl,
} from "../../services/applicationApi";

const STATUSES = ["pending", "in_review", "contacted", "approved", "rejected"];

const STATUS_COLORS = {
  pending: "#F58220",
  in_review: "#087BC1",
  contacted: "#6B46C1",
  approved: "#2F9E44",
  rejected: "#DC2626",
};

const th = { textAlign: "left", padding: "10px 12px", fontSize: 13, color: "#153B59", borderBottom: "1px solid #D5E0EC", background: "#F7FAFE", whiteSpace: "nowrap" };
const td = { padding: "10px 12px", fontSize: 14, color: "#17213B", borderBottom: "1px solid #EDF1F6" };

/**
 * Generic table used by both applications pages.
 * columns: [{ label, render: (row) => node }]
 */
const ApplicationsPage = ({ title, resource, columns, showDocument = false }) => {
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchApplications(resource, { status, search: query, page });
      setRows(res.data);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [resource, status, query, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await updateApplicationStatus(resource, id, newStatus);
      setRows((prev) => prev.map((r) => (r._id === id ? res.data : r)));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ color: "#123D83", marginBottom: 4 }}>{title}</h2>
      <p style={{ color: "#738194", marginTop: 0 }}>{pagination.total} total</p>

      {/* Filters */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", margin: "16px 0" }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              setPage(1);
              setQuery(search);
            }
          }}
          placeholder="Search name, city, treatment (press Enter)"
          style={{ padding: "8px 12px", minWidth: 260, border: "1px solid #D5E0EC", borderRadius: 8 }}
        />

        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          style={{ padding: "8px 12px", border: "1px solid #D5E0EC", borderRadius: 8 }}
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s.replace("_", " ")}</option>
          ))}
        </select>

        <button
          onClick={load}
          style={{ padding: "8px 16px", background: "#087BC1", color: "#fff", border: 0, borderRadius: 8, cursor: "pointer" }}
        >
          Refresh
        </button>
      </div>

      {error && (
        <div style={{ background: "#FEF2F2", color: "#DC2626", padding: 12, borderRadius: 8, marginBottom: 12 }}>
          {error}
        </div>
      )}

      {/* Table */}
      <div style={{ overflowX: "auto", border: "1px solid #D5E0EC", borderRadius: 12 }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={th}>Submitted</th>
              {columns.map((c) => (
                <th key={c.label} style={th}>{c.label}</th>
              ))}
              {showDocument && <th style={th}>Document</th>}
              <th style={th}>Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr><td style={td} colSpan={columns.length + 3}>Loading...</td></tr>
            ) : rows.length === 0 ? (
              <tr><td style={td} colSpan={columns.length + 3}>No applications found.</td></tr>
            ) : (
              rows.map((row) => (
                <tr key={row._id}>
                  <td style={td}>{new Date(row.createdAt).toLocaleString()}</td>

                  {columns.map((c) => (
                    <td key={c.label} style={td}>{c.render(row)}</td>
                  ))}

                  {showDocument && (
                    <td style={td}>
                      {row.insuranceDocument ? (
                        <a href={documentUrl(row.insuranceDocument)} target="_blank" rel="noreferrer" style={{ color: "#087BC1" }}>
                          View
                        </a>
                      ) : (
                        "-"
                      )}
                    </td>
                  )}

                  <td style={td}>
                    <select
                      value={row.status || "pending"}
                      onChange={(e) => handleStatusChange(row._id, e.target.value)}
                      style={{
                        padding: "6px 10px",
                        borderRadius: 999,
                        border: `1px solid ${STATUS_COLORS[row.status] || "#D5E0EC"}`,
                        color: STATUS_COLORS[row.status] || "#17213B",
                        fontWeight: 600,
                        background: "#fff",
                      }}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s.replace("_", " ")}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 16 }}>
        <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
        <span style={{ fontSize: 14 }}>Page {pagination.page} of {pagination.pages || 1}</span>
        <button disabled={page >= pagination.pages} onClick={() => setPage((p) => p + 1)}>Next</button>
      </div>
    </div>
  );
};

export default ApplicationsPage;

/* ------------------------------------------------------------------ */
/* Two thin pages. You can move these into their own files if you like */
/* ------------------------------------------------------------------ */

export const InsuranceApplications = () => (
  <ApplicationsPage
    title="Insurance Applications"
    resource="insurance"
    showDocument
    columns={[
      { label: "Policy Holder", render: (r) => r.policyHolderName },
      { label: "City", render: (r) => r.city },
      { label: "Treatment", render: (r) => r.treatmentCondition },
      { label: "Insurance Type", render: (r) => r.insuranceType },
    ]}
  />
);

export const MedicalLoanApplications = () => (
  <ApplicationsPage
    title="Medical Loan Applications"
    resource="medical-loan"
    columns={[
      { label: "Patient", render: (r) => r.patientName },
      { label: "City", render: (r) => r.city },
      { label: "Monthly Income", render: (r) => `₹${Number(r.monthlyIncome).toLocaleString("en-IN")}` },
      { label: "Treatment", render: (r) => r.treatmentCondition },
    ]}
  />
);
