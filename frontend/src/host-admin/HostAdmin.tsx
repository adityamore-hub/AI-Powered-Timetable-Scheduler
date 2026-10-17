import { useState } from "react";
import { ShieldCheck, LockKeyhole, RefreshCw, CheckCircle2, XCircle, Clock3, LogOut, ClipboardList } from "lucide-react";
import "./HostAdmin.css";

const API_BASE = "http://127.0.0.1:8000";

type PendingAccount = {
  id: number;
  account_id?: number;
  full_name?: string;
  name?: string;
  email: string;
  role?: string;
  requested_role?: string;
  status?: string;
  created_at?: string;
};

type AuditEntry = {
  id?: number;
  action?: string;
  event_type?: string;
  account_id?: number;
  actor?: string;
  details?: string;
  created_at?: string;
  timestamp?: string;
};

export default function HostAdmin() {
  const [hostToken, setHostToken] = useState("");
  const [connected, setConnected] = useState(false);
  const [pending, setPending] = useState<PendingAccount[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function apiRequest(path: string, options: RequestInit = {}) {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "X-Host-Admin-Token": hostToken,
        ...(options.headers || {}),
      },
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(body.detail || body.message || `Request failed (${response.status})`);
    }
    return body;
  }

  async function loadDashboard() {
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const [pendingData, auditData] = await Promise.all([
        apiRequest("/api/auth/host/pending"),
        apiRequest("/api/auth/host/audit"),
      ]);
      const pendingRows = Array.isArray(pendingData) ? pendingData : (pendingData.requests || pendingData.items || pendingData.pending || []);
      const auditRows = Array.isArray(auditData) ? auditData : (auditData.audit || auditData.items || auditData.records || []);
      setPending(pendingRows);
      setAudit(auditRows);
      setConnected(true);
    } catch (e) {
      setConnected(false);
      setError(e instanceof Error ? e.message : "Could not connect to the host API.");
    } finally {
      setLoading(false);
    }
  }

  async function decide(account: PendingAccount, decision: "approve" | "reject") {
    const id = account.id ?? account.account_id;
    if (id === undefined) {
      setError("This request does not include an account ID. Check the API response shape.");
      return;
    }
    const label = account.full_name || account.name || account.email || `Account ${id}`;
    if (!window.confirm(`${decision === "approve" ? "Approve" : "Reject"} HOD request for ${label}?`)) return;
    setLoading(true);
    setError("");
    setNotice("");
    try {
      await apiRequest(`/api/auth/host/${id}/${decision}`, { method: "POST" });
      setNotice(`Request ${decision === "approve" ? "approved" : "rejected"} successfully.`);
      await loadDashboard();
    } catch (e) {
      setError(e instanceof Error ? e.message : "The decision could not be saved.");
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    setHostToken("");
    setConnected(false);
    setPending([]);
    setAudit([]);
    setError("");
    setNotice("");
  }

  if (!connected) {
    return (
      <main className="host-page">
        <section className="host-login-card">
          <div className="host-brand-mark"><ShieldCheck size={30} /></div>
          <p className="host-eyebrow">RESTRICTED ACCESS</p>
          <h1>Host Admin Portal</h1>
          <p className="host-subtitle">Sign in to review HOD registration requests and view the approval audit log.</p>
          <form onSubmit={(event) => { event.preventDefault(); void loadDashboard(); }}>
            <label htmlFor="host-token">Host access token</label>
            <div className="host-input-wrap">
              <LockKeyhole size={18} />
              <input
                id="host-token"
                type="password"
                value={hostToken}
                onChange={(event) => setHostToken(event.target.value)}
                placeholder="Enter the token configured on the backend"
                autoComplete="current-password"
                required
              />
            </div>
            <button className="host-primary-button" type="submit" disabled={loading || !hostToken.trim()}>
              {loading ? "Verifying access..." : "Open admin dashboard"}
            </button>
          </form>
          <div className="host-security-note">
            <LockKeyhole size={16} />
            <span>This starter page uses the existing development token API. It is not a production host-authentication system.</span>
          </div>
          {error && <div className="host-alert host-alert-error" role="alert">{error}</div>}
          <p className="host-footer">AI-Powered Timetable Scheduler · Host access only</p>
        </section>
      </main>
    );
  }

  return (
    <main className="host-dashboard">
      <header className="host-topbar">
        <div className="host-topbar-brand">
          <div className="host-brand-mark small"><ShieldCheck size={23} /></div>
          <div><strong>Host Admin</strong><span>Timetable Scheduler System</span></div>
        </div>
        <div className="host-topbar-actions">
          <button className="host-secondary-button" onClick={() => void loadDashboard()} disabled={loading}>
            <RefreshCw size={16} /> Refresh
          </button>
          <button className="host-logout-button" onClick={logout}><LogOut size={16} /> Lock portal</button>
        </div>
      </header>

      <section className="host-dashboard-content">
        <div className="host-heading-row">
          <div>
            <p className="host-eyebrow">SYSTEM ADMINISTRATION</p>
            <h1>Host dashboard</h1>
            <p className="host-subtitle">Review access requests before HOD accounts can sign in.</p>
          </div>
          <span className="host-access-pill"><span /> Connected to API</span>
        </div>

        {error && <div className="host-alert host-alert-error" role="alert">{error}</div>}
        {notice && <div className="host-alert host-alert-success" role="status">{notice}</div>}

        <div className="host-stats-grid">
          <article className="host-stat-card"><span>Pending HOD requests</span><strong>{pending.length}</strong><small>Waiting for a host decision</small></article>
          <article className="host-stat-card"><span>Audit entries loaded</span><strong>{audit.length}</strong><small>Recent recorded events</small></article>
        </div>

        <section className="host-panel">
          <div className="host-panel-heading">
            <div className="host-panel-icon"><Clock3 size={20} /></div>
            <div><h2>Pending HOD requests</h2><p>Approve only HOD accounts that you have verified.</p></div>
          </div>
          {pending.length === 0 ? (
            <div className="host-empty-state"><CheckCircle2 size={27} /><strong>No pending requests</strong><span>New HOD registrations will appear here.</span></div>
          ) : (
            <div className="host-table-wrap">
              <table className="host-table">
                <thead><tr><th>Applicant</th><th>Email</th><th>Requested role</th><th>Status</th><th>Decision</th></tr></thead>
                <tbody>{pending.map((account, index) => (
                  <tr key={account.id ?? account.account_id ?? account.email ?? index}>
                    <td><strong>{account.full_name || account.name || "Name not provided"}</strong><small>Account ID: {account.id ?? account.account_id ?? "—"}</small></td>
                    <td>{account.email}</td>
                    <td><span className="host-role-chip">{account.requested_role || account.role || "HOD"}</span></td>
                    <td><span className="host-status"><span />{account.status || "Pending"}</span></td>
                    <td><div className="host-decision-actions">
                      <button className="host-approve-button" onClick={() => void decide(account, "approve")} disabled={loading}><CheckCircle2 size={15} /> Approve</button>
                      <button className="host-reject-button" onClick={() => void decide(account, "reject")} disabled={loading}><XCircle size={15} /> Reject</button>
                    </div></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </section>

        <section className="host-panel">
          <div className="host-panel-heading">
            <div className="host-panel-icon"><ClipboardList size={20} /></div>
            <div><h2>Approval audit log</h2><p>Events returned by the backend audit endpoint.</p></div>
          </div>
          {audit.length === 0 ? (
            <div className="host-empty-state compact"><ClipboardList size={24} /><span>No audit entries were returned.</span></div>
          ) : (
            <div className="host-audit-list">{audit.map((entry, index) => (
              <article className="host-audit-row" key={entry.id ?? `${entry.created_at ?? entry.timestamp ?? "event"}-${index}`}>
                <div className="host-audit-dot" />
                <div className="host-audit-main">
                  <strong>{entry.action || entry.event_type || "Audit event"}</strong>
                  <span>{entry.details || `Account ID: ${entry.account_id ?? "—"}`}</span>
                </div>
                <div className="host-audit-meta"><span>{entry.actor || "System"}</span><small>{entry.created_at || entry.timestamp || "Time not provided"}</small></div>
              </article>
            ))}</div>
          )}
        </section>
        <p className="host-bottom-note">Security reminder: this token-based development flow should be replaced with dedicated host accounts, server-side sessions, and role-protected endpoints before deployment.</p>
      </section>
    </main>
  );
}
