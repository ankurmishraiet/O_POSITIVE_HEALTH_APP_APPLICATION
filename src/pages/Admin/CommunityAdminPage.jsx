import React, { useCallback, useEffect, useState } from "react";
import {
  adminFetchQuestions,
  adminAddExpertAnswer,
  adminUpdateQuestionStatus,
  adminDeleteQuestion,
} from "../../services/communityAdminApi";

const STATUS_COLORS = {
  pending: "#F58220",
  approved: "#2F9E44",
  rejected: "#DC2626",
};

const btn = (bg, color = "#fff") => ({
  padding: "6px 14px",
  background: bg,
  color,
  border: 0,
  borderRadius: 8,
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 600,
});

export default function CommunityAdminPage() {
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [drafts, setDrafts] = useState({}); // expert answer text per question
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminFetchQuestions({ status, search: query, page });
      setRows(res.data);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, query, page]);

  useEffect(() => {
    load();
  }, [load]);

  const replaceRow = (updated) =>
    setRows((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));

  const handleStatus = async (id, newStatus) => {
    try {
      setBusyId(id);
      const res = await adminUpdateQuestionStatus(id, newStatus);
      replaceRow(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this question and all its answers?")) return;
    try {
      setBusyId(id);
      await adminDeleteQuestion(id);
      setRows((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleExpertAnswer = async (id) => {
    const text = (drafts[id] || "").trim();
    if (text.length < 5) {
      setError("Expert answer must be at least 5 characters.");
      return;
    }
    try {
      setBusyId(id);
      setError("");
      const res = await adminAddExpertAnswer(id, text);
      replaceRow(res.data);
      setDrafts((d) => ({ ...d, [id]: "" }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ color: "#123D83", marginBottom: 4 }}>Community Questions</h2>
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
          placeholder="Search question, name, category (press Enter)"
          style={{ padding: "8px 12px", minWidth: 280, border: "1px solid #D5E0EC", borderRadius: 8 }}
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
          <option value="pending">Pending review</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>

        <button onClick={load} style={btn("#087BC1")}>Refresh</button>
      </div>

      {error && (
        <div style={{ background: "#FEF2F2", color: "#DC2626", padding: 12, borderRadius: 8, marginBottom: 12 }}>
          {error}
        </div>
      )}

      {loading ? (
        <p>Loading...</p>
      ) : rows.length === 0 ? (
        <p>No questions found.</p>
      ) : (
        rows.map((q) => (
          <div
            key={q.id}
            style={{
              background: "#fff",
              border: "1px solid #D5E0EC",
              borderRadius: 12,
              padding: 16,
              marginBottom: 16,
              opacity: busyId === q.id ? 0.6 : 1,
            }}
          >
            {/* Top row */}
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div style={{ fontSize: 13, color: "#738194" }}>
                <b style={{ color: "#17213B" }}>{q.authorName}</b> · {q.category} ·{" "}
                {new Date(q.createdAt).toLocaleString()}
              </div>

              <span
                style={{
                  padding: "3px 12px",
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 700,
                  color: STATUS_COLORS[q.status],
                  border: `1px solid ${STATUS_COLORS[q.status]}`,
                }}
              >
                {q.status}
              </span>
            </div>

            <p style={{ fontSize: 16, fontWeight: 600, color: "#17213B", margin: "10px 0" }}>
              {q.question}
            </p>

            <div style={{ fontSize: 12, color: "#738194", marginBottom: 10 }}>
              {q.helpfulCount} helpful · {q.answerCount} answers
            </div>

            {/* Actions */}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
              {q.status !== "approved" && (
                <button style={btn("#2F9E44")} onClick={() => handleStatus(q.id, "approved")}>
                  Approve
                </button>
              )}
              {q.status !== "rejected" && (
                <button style={btn("#F58220")} onClick={() => handleStatus(q.id, "rejected")}>
                  Reject
                </button>
              )}
              {q.status !== "pending" && (
                <button style={btn("#EAF4FF", "#123D83")} onClick={() => handleStatus(q.id, "pending")}>
                  Move to pending
                </button>
              )}
              <button style={btn("#DC2626")} onClick={() => handleDelete(q.id)}>
                Delete
              </button>
            </div>

            {/* Answers */}
            {q.answers.map((a) => (
              <div
                key={a.id}
                style={{
                  background: a.isExpert ? "#EAF4FF" : "#F8FAFC",
                  borderRadius: 10,
                  padding: 12,
                  marginBottom: 8,
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 700, color: "#17213B" }}>
                  {a.authorName}
                  {a.isExpert && (
                    <span
                      style={{
                        marginLeft: 8,
                        background: "#A5C83C",
                        color: "#17213B",
                        fontSize: 10,
                        padding: "2px 6px",
                        borderRadius: 4,
                      }}
                    >
                      EXPERT ANSWER
                    </span>
                  )}
                  <span style={{ marginLeft: 8, fontWeight: 400, color: "#738194" }}>
                    {new Date(a.createdAt).toLocaleString()} · {a.likeCount} likes
                  </span>
                </div>
                <div style={{ fontSize: 14, color: "#153B59", marginTop: 6, whiteSpace: "pre-wrap" }}>
                  {a.text}
                </div>
              </div>
            ))}

            {/* Write expert answer */}
            <textarea
              value={drafts[q.id] || ""}
              onChange={(e) => setDrafts((d) => ({ ...d, [q.id]: e.target.value }))}
              placeholder="Write an expert answer (shown to users with the Expert badge)..."
              rows={3}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: 10,
                border: "1px solid #D5E0EC",
                borderRadius: 8,
                marginTop: 4,
                fontFamily: "inherit",
              }}
            />
            <div style={{ marginTop: 8 }}>
              <button style={btn("#087BC1")} onClick={() => handleExpertAnswer(q.id)}>
                Post expert answer
              </button>
            </div>
          </div>
        ))
      )}

      {/* Pagination */}
      <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 8 }}>
        <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
        <span style={{ fontSize: 14 }}>
          Page {pagination.page} of {pagination.pages || 1}
        </span>
        <button disabled={page >= pagination.pages} onClick={() => setPage((p) => p + 1)}>Next</button>
      </div>
    </div>
  );
}