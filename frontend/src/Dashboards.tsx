import { useEffect, useState } from "react";
import {
  Activity, Bell, BookOpen, CalendarDays, CheckCircle2, ChevronDown,
  ClipboardCheck, Clock3, FileText, FlaskConical, LayoutDashboard, LogOut,
  Menu, MessageSquare, ShieldCheck, Sparkles, Users, X, Building2, GraduationCap
} from "lucide-react";
import "./Dashboards.css";

type Role = "faculty" | "hod" | "coordinator";
type AccessRequest = { id: number; full_name: string; email: string; mobile: string; department: string; role: "coordinator" | "faculty"; created_at: string };
type DepartmentMember = { id: number; full_name: string; email: string; mobile: string; department: string; role: "hod" | "coordinator" | "faculty"; created_at: string };

const configs = {
  faculty: { label: "Faculty", department: "Computer Engineering", nav: ["Dashboard", "Create TimeTable", "My TimeTable", "Chats", "Requests"] },
  hod: { label: "Head of Department", department: "Computer Engineering", nav: ["Dashboard", "Create TimeTable", "My TimeTable", "Chats", "Requests", "Department Members"] },
  coordinator: { label: "Academic Coordinator", department: "Computer Engineering", nav: ["Dashboard", "Create TimeTable", "My TimeTable", "Chats", "Requests"] },
} as const;

function initialsFor(name: string) {
  return name.split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase() || "").join("") || "U";
}

export default function RoleDashboard({ role }: { role: Role }) {
  const config = configs[role];
  const isHod = role === "hod";
  const [active, setActive] = useState("Dashboard");
  const [mobileNav, setMobileNav] = useState(false);
  const [notice, setNotice] = useState("");
  const [showProfile, setShowProfile] = useState(false);
  const [accessRequests, setAccessRequests] = useState<AccessRequest[]>([]);
  const [departmentMembers, setDepartmentMembers] = useState<DepartmentMember[]>([]);
  const [accessLoading, setAccessLoading] = useState(false);
  const [accessError, setAccessError] = useState("");
  const [accessBusyId, setAccessBusyId] = useState<number | null>(null);
  const [membersLoading, setMembersLoading] = useState(false);
  const [membersError, setMembersError] = useState("");

  const storedUser = (() => { try { return JSON.parse(sessionStorage.getItem("auth_user") || "{}"); } catch { return {}; } })();
  const displayName = typeof storedUser.full_name === "string" && storedUser.full_name.trim() ? storedUser.full_name : config.label;
  const displayDepartment = typeof storedUser.department === "string" && storedUser.department.trim() ? storedUser.department : config.department;
  const initials = initialsFor(displayName);

  async function loadAccessRequests() {
    const token = sessionStorage.getItem("access_token");
    if (!token) { setAccessError("Your login session is missing. Please sign out and log in again."); return; }
    setAccessLoading(true); setAccessError("");
    try {
      const response = await fetch("http://127.0.0.1:8000/api/auth/hod/pending", { headers: { Authorization: `Bearer ${token}` } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not load access requests.");
      setAccessRequests(data);
    } catch (error) { setAccessError(error instanceof Error ? error.message : "Could not connect to the backend."); }
    finally { setAccessLoading(false); }
  }

  async function loadDepartmentMembers() {
    const token = sessionStorage.getItem("access_token");
    if (!token) { setMembersError("Your login session is missing. Please sign out and log in again."); return; }
    setMembersLoading(true); setMembersError("");
    try {
      const response = await fetch("http://127.0.0.1:8000/api/auth/hod/members", { headers: { Authorization: `Bearer ${token}` } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not load department members.");
      setDepartmentMembers(data);
    } catch (error) { setMembersError(error instanceof Error ? error.message : "Could not connect to the backend."); }
    finally { setMembersLoading(false); }
  }

  async function reviewAccessRequest(id: number, decision: "approve" | "reject") {
    const token = sessionStorage.getItem("access_token");
    if (!token) { setAccessError("Your login session is missing. Please log in again."); return; }
    setAccessBusyId(id); setAccessError("");
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/auth/hod/${id}/${decision}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(decision === "reject" ? { reason: "Rejected by department HOD" } : {}),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || `Could not ${decision} this request.`);
      setNotice(data.message || `Request ${decision}d successfully.`);
      await loadAccessRequests();
    } catch (error) { setAccessError(error instanceof Error ? error.message : "Could not connect to the backend."); }
    finally { setAccessBusyId(null); }
  }

  useEffect(() => {
    if (isHod && active === "Requests") void loadAccessRequests();
    if (isHod && active === "Department Members") void loadDepartmentMembers();
  }, [isHod, active]);

  const navIcon = (item: string) => {
    if (item === "Dashboard") return <LayoutDashboard size={20}/>;
    if (item.includes("TimeTable")) return <CalendarDays size={20}/>;
    if (item === "Chats") return <MessageSquare size={20}/>;
    if (item === "Requests") return <Bell size={20}/>;
    if (item === "Department Members") return <Users size={20}/>;
    return <Activity size={20}/>;
  };

  const openSection = (section: string) => {
    setActive(section);
    setMobileNav(false);
    if (section === "Create TimeTable") setNotice("Timetable creation workspace is the next module to connect.");
    else setNotice("");
  };

  const onLogout = () => {
    // Keep the app's existing authentication state intact until its parent logout flow is wired here.
    setNotice("Please use your application's existing logout control if one is provided.");
  };

  return <div className="dash-shell">
    <aside className={`dash-sidebar ${mobileNav ? "open" : ""}`}>
      <div className="dash-brand">
        <span className="dash-brand-icon"><CalendarDays size={27}/></span>
        <span className="dash-brand-name"><b>AI Powered</b><b>Time Table Schedular</b></span>
        <button className="dash-mobile-close" onClick={() => setMobileNav(false)} aria-label="Close menu"><X size={20}/></button>
      </div>
      <nav className="dash-nav" aria-label="Main navigation">
        {config.nav.map(item => <button key={item} className={active === item ? "selected" : ""} onClick={() => openSection(item)}>
          <span className="dash-nav-icon">{navIcon(item)}</span><span>{item}</span>
        </button>)}
        <button className="dash-nav-logout" onClick={onLogout}><span className="dash-nav-icon"><LogOut size={20}/></span><span>Logout</span></button>
      </nav>
    </aside>
    {mobileNav && <button className="dash-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)}/>}
    <main className="dash-main">
      <header className="dash-topbar">
        <button className="dash-mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={22}/></button>
        <div className="dash-top-spacer"/>
        <button className="dash-notification" aria-label="Notifications" onClick={() => setNotice("You are all caught up.")}><Bell size={22}/><i/></button>
        <button className="dash-user-button" onClick={() => setShowProfile(v => !v)} aria-expanded={showProfile}>
          <span className="dash-avatar">{initials}</span>
          <span className="dash-user-text"><b>{displayName}</b><small>{config.label}</small></span><ChevronDown size={16}/>
        </button>
        {showProfile && <div className="dash-profile-pop"><b>{displayName}</b><span>{config.label}</span><small>{displayDepartment}</small></div>}
      </header>

      <div className="dash-content">
        {notice && <div className="dash-notice" role="status"><CheckCircle2 size={18}/><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={16}/></button></div>}

        {active === "Dashboard" && <>
          <section className="dash-hero">
            <div className="dash-hero-copy">
              <div className="dash-overline"><span className="dash-sparkle"><Sparkles size={17}/></span>Welcome Back,</div>
              <h1>Welcome to<br/><span>AI Powered Time Table Schedular</span></h1>
              <p>Your smart companion for creating optimized<br className="desktop-break"/> time tables. Plan, manage, and streamline your<br className="desktop-break"/> academic schedule with the power of AI.</p>
              <div className="dash-hero-actions">
                <button className="dash-primary-action" onClick={() => openSection("Create TimeTable")}><CalendarDays size={20}/>Create New TimeTable <span>→</span></button>
              </div>
            </div>
            <div className="dash-hero-art" aria-hidden="true">
              <div className="art-glow"/>
              <div className="art-books"><div/><div/><div/></div>
              <div className="art-cap"><div className="cap-top"/><div className="cap-base"/><div className="cap-tassel"/></div>
              <div className="art-calendar"><div className="calendar-rings"><i/><i/></div><div className="calendar-grid">{Array.from({length: 9}, (_, i) => <i key={i}/>)}</div><span className="calendar-check">✓</span></div>
              <div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/>
            </div>
          </section>

          <section className="dash-feature-grid" aria-label="Quick actions">
            <button className="dash-feature-card" onClick={() => openSection("Create TimeTable")}><span className="feature-icon feature-blue"><CalendarDays size={25}/></span><b>Create New TimeTable</b><small>Generate a fresh timetable with optimized scheduling and constraints.</small><span className="feature-arrow">→</span></button>
<button
  className="dash-feature-card"
  onClick={() => openSection("Requests")}
>
  <span className="feature-icon feature-green">
    <Bell size={25} />
  </span>
  <b>Requests</b>
  <small>
    View and manage pending access requests, approvals, and request updates.
  </small>
  <span className="feature-arrow">→</span>
</button>
            <button className="dash-feature-card" onClick={() => openSection("My TimeTable")}><span className="feature-icon feature-purple"><Clock3 size={25}/></span><b>My TimeTable</b><small>View, manage and edit your created timetables.</small><span className="feature-arrow">→</span></button>
            <button className="dash-feature-card" onClick={() => openSection("Chats")}><span className="feature-icon feature-orange"><MessageSquare size={25}/></span><b>Chats</b><small>Connect with your team and get support.</small><span className="feature-arrow">→</span></button>
          </section>

          <section className="dash-summary-strip">
            <div><span className="summary-icon"><CalendarDays size={24}/></span><span className="summary-copy"><b>0</b><small>Timetables Created</small></span></div>
            <div><span className="summary-icon"><Users size={24}/></span><span className="summary-copy"><b>{isHod ? accessRequests.length : 0}</b><small>Pending Requests</small></span></div>
            <div><span className="summary-icon"><MessageSquare size={24}/></span><span className="summary-copy"><b>0</b><small>New Messages</small></span></div>
            <div><span className="summary-icon"><Clock3 size={24}/></span><span className="summary-copy"><b>0</b><small>Active Departments</small></span></div>
          </section>
        </>}

        {isHod && active === "Requests" && <section className="dash-panel">
          <div className="dash-panel-head"><div><span className="dash-panel-kicker">DEPARTMENT ACCESS</span><h2>Pending AC &amp; Faculty requests</h2></div><button className="dash-outline-button" onClick={() => void loadAccessRequests()} disabled={accessLoading}><Activity size={16}/> Refresh</button></div>
          <p className="dash-panel-description">Only requests from your department are shown. Approving a request enables that account to log in.</p>
          {accessError && <div className="dash-inline-error" role="alert"><ShieldCheck size={17}/>{accessError}</div>}
          {accessLoading ? <p className="dash-empty">Loading pending requests…</p> : accessRequests.length === 0 ? <p className="dash-empty">No pending Academic Coordinator or Faculty requests for your department.</p> : <div className="dash-table-wrap"><table className="dash-table"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Submitted</th><th>Actions</th></tr></thead><tbody>{accessRequests.map(request => <tr key={request.id}><td><b>{request.full_name}</b><small>{request.mobile}</small></td><td>{request.email}</td><td>{request.role === "coordinator" ? "Academic Coordinator" : "Faculty"}</td><td>{new Date(request.created_at).toLocaleDateString()}</td><td><div className="dash-row-actions"><button className="dash-outline-button" disabled={accessBusyId === request.id} onClick={() => void reviewAccessRequest(request.id, "approve")}>Approve</button><button className="dash-outline-button" disabled={accessBusyId === request.id} onClick={() => void reviewAccessRequest(request.id, "reject")}>Reject</button></div></td></tr>)}</tbody></table></div>}
        </section>}

        {isHod && active === "Department Members" && <section className="dash-panel">
          <div className="dash-panel-head"><div><span className="dash-panel-kicker">YOUR DEPARTMENT</span><h2>Department Members</h2></div><button className="dash-outline-button" onClick={() => void loadDepartmentMembers()} disabled={membersLoading}><Activity size={16}/> Refresh</button></div>
          <p className="dash-panel-description">Approved accounts belonging to your department only.</p>
          {membersError && <div className="dash-inline-error" role="alert"><ShieldCheck size={17}/>{membersError}</div>}
          {membersLoading ? <p className="dash-empty">Loading department members…</p> : departmentMembers.length === 0 && !membersError ? <p className="dash-empty">No approved department members found.</p> : <div className="dash-table-wrap"><table className="dash-table"><thead><tr><th>Name</th><th>Email</th><th>Mobile</th><th>Role</th><th>Department</th></tr></thead><tbody>{departmentMembers.map(member => <tr key={member.id}><td><b>{member.full_name}</b></td><td>{member.email}</td><td>{member.mobile || "—"}</td><td>{member.role === "hod" ? "HOD" : member.role === "coordinator" ? "Academic Coordinator" : "Faculty"}</td><td>{member.department}</td></tr>)}</tbody></table></div>}
        </section>}

        {active !== "Dashboard" && !(isHod && (active === "Requests" || active === "Department Members")) && <section className="dash-section-page">
          <span className="dash-section-icon">{active.includes("TimeTable") ? <CalendarDays size={25}/> : active === "Chats" ? <MessageSquare size={25}/> : <GraduationCap size={25}/>}</span>
          <h1>{active}</h1>
          <p>This section is ready for its feature implementation. Your dashboard navigation and existing HOD request workflows are retained.</p>
          {active === "Create TimeTable" && <button className="dash-primary-action" onClick={() => setNotice("The timetable generation form is not connected in the current dashboard component yet.")}><Sparkles size={18}/>Start timetable setup <span>→</span></button>}
        </section>}
        <footer className="dash-footer"><span>AI Powered Time Table Schedular</span><span>Academic workspace</span></footer>
      </div>
    </main>
  </div>;
}
