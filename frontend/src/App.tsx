import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  CalendarCheck2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Clock3,
  FileText,
  FlaskConical,
  GraduationCap,
  Layers3,
  LockKeyhole,
  Menu,
  Network,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";

const features = [
  {
    icon: CalendarCheck2,
    title: "Automatic timetable generation",
    description:
      "Generate weekly schedules from academic requirements instead of arranging every period manually.",
    tone: "blue",
  },
  {
    icon: ShieldCheck,
    title: "Conflict detection",
    description:
      "Identify teacher, room, division and practical-batch clashes before a timetable is submitted.",
    tone: "violet",
  },
  {
    icon: Users,
    title: "Balanced faculty workload",
    description:
      "Use assigned subjects and weekly teaching loads to help distribute lectures and practicals fairly.",
    tone: "mint",
  },
  {
    icon: FlaskConical,
    title: "Practical and lab planning",
    description:
      "Schedule double-period practicals, batches and suitable laboratories without overlapping resources.",
    tone: "amber",
  },
  {
    icon: FileText,
    title: "Academic document support",
    description:
      "Bring in syllabus, academic calendar, workload and subject-allocation documents for review.",
    tone: "rose",
  },
  {
    icon: Network,
    title: "Department-wide coordination",
    description:
      "Keep department data, timetable drafts, feedback and approved versions in one organized workflow.",
    tone: "sky",
  },
];

const workflow = [
  {
    number: "01",
    title: "Prepare academic data",
    text: "Add departments, faculty, subjects, divisions, rooms, labs and availability—or upload supported documents.",
  },
  {
    number: "02",
    title: "Set workload and rules",
    text: "Confirm subject assignments, weekly lecture/practical requirements, working days and period timings.",
  },
  {
    number: "03",
    title: "Generate and optimize",
    text: "The scheduling engine searches for a timetable that satisfies mandatory constraints and improves preferences.",
  },
  {
    number: "04",
    title: "Review and publish",
    text: "The Academic Coordinator submits a draft, the HOD reviews it, and the approved timetable is shared with faculty.",
  },
];

function Logo() {
  return (
    <a className="brand" href="#home" aria-label="AI Timetable home">
      <span className="brand-mark"><CalendarDays size={22} strokeWidth={2.3} /></span>
      <span className="brand-copy">
        <strong>AI Timetable</strong>
        <small>SMART ACADEMIC PLANNING</small>
      </span>
    </a>
  );
}

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAccessNote, setShowAccessNote] = useState(false);

  const closeMenu = () => setMobileMenuOpen(false);
  const openAccessNote = () => {
    setShowAccessNote(true);
    closeMenu();
  };

  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="container nav-wrap">
          <Logo />
          <button
            className="mobile-menu-button"
            aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <nav className={`main-nav ${mobileMenuOpen ? "is-open" : ""}`}>
            <a href="#features" onClick={closeMenu}>Features</a>
            <a href="#workflow" onClick={closeMenu}>How it works</a>
            <a href="#technology" onClick={closeMenu}>Technology</a>
            <a href="#roles" onClick={closeMenu}>User roles</a>
            
          <button
            type="button"
            className="nav-login"
            onClick={() => {
              window.location.href = "/login";
            }}
          >
            Faculty Login <ArrowUpRight size={15} />
          </button>

          </nav>
        </div>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-glow hero-glow-one" />
          <div className="hero-glow hero-glow-two" />
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="eyebrow"><span className="eyebrow-dot" /> INTELLIGENT ACADEMIC SCHEDULING</div>
              <h1>Better timetables.<br /><span>Less manual work.</span></h1>
              <p className="hero-description">
                Plan lectures, practicals, faculty workload and classrooms in one place.
                Generate optimized college timetables with a review process built for real academic teams.
              </p>
              <div className="hero-actions">
                <a className="button button-primary" href="#workflow">
                  Explore how it works <ArrowRight size={18} />
                </a>
                <a className="button button-secondary" href="#features">
                  Explore features
                </a>
              </div>
              <div className="hero-proof">
                <span><CheckCircle2 size={17} /> Conflict-aware planning</span>
                <span><CheckCircle2 size={17} /> Human-reviewed approval</span>
              </div>
            </div>

            <div className="hero-visual" aria-label="Illustration of a weekly timetable dashboard">
              <div className="visual-orbit orbit-one" />
              <div className="visual-orbit orbit-two" />
              <div className="schedule-window">
                <div className="schedule-topbar">
                  <div className="window-dots"><i /><i /><i /></div>
                  <span>Weekly timetable preview</span>
                  <span className="live-pill"><span /> Preview</span>
                </div>
                <div className="schedule-summary">
                  <div>
                    <small>SEMESTER 5 · DIVISION A</small>
                    <h3>Weekly schedule</h3>
                  </div>
                  <div className="summary-icon"><CalendarCheck2 size={20} /></div>
                </div>
                <div className="mini-calendar">
                  <div className="calendar-labels">
                    <span>TIME</span><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span>
                  </div>
                  {[
                    ["09:00", "AI", "DBMS", "CN", "AI", "LAB"],
                    ["10:00", "ML", "CN", "DBMS", "ML", "LAB"],
                    ["11:00", "DBMS", "ML", "AI", "CN", "PROJECT"],
                    ["12:00", "BREAK", "BREAK", "BREAK", "BREAK", "BREAK"],
                    ["13:00", "CN", "AI", "ML", "DBMS", "TUTORIAL"],
                  ].map((row, rowIndex) => (
                    <div className="calendar-row" key={row[0]}>
                      <span className="time-label">{row[0]}</span>
                      {row.slice(1).map((item, cellIndex) => (
                        <span
                          className={`calendar-cell cell-${(rowIndex + cellIndex) % 5} ${item === "BREAK" ? "cell-break" : ""} ${item === "LAB" ? "cell-lab" : ""}`}
                          key={`${row[0]}-${cellIndex}`}
                        >{item}</span>
                      ))}
                    </div>
                  ))}
                </div>
                <div className="schedule-footer">
                  <span><i className="legend-dot legend-blue" /> Lecture</span>
                  <span><i className="legend-dot legend-purple" /> Practical</span>
                  <span><i className="legend-dot legend-green" /> Free slot</span>
                </div>
              </div>
              <div className="floating-card floating-card-top">
                <span className="floating-icon purple"><BrainCircuit size={18} /></span>
                <span><strong>Constraint-aware</strong><small>Scheduling engine</small></span>
                <Check size={17} className="floating-check" />
              </div>
              <div className="floating-card floating-card-bottom">
                <span className="floating-icon green"><ShieldCheck size={18} /></span>
                <span><strong>Review workflow</strong><small>Coordinator → HOD</small></span>
              </div>
              <div className="hero-sparkle sparkle-one"><Sparkles size={18} /></div>
              <div className="hero-sparkle sparkle-two"><Zap size={17} /></div>
            </div>
          </div>
          <div className="container hero-bottom">
            <span>DESIGNED FOR COLLEGE-WIDE PLANNING</span>
            <div className="hero-bottom-items">
              <span><GraduationCap size={17} /> Departments & semesters</span>
              <span><Users size={17} /> Faculty workload</span>
              <span><FlaskConical size={17} /> Practical batches & labs</span>
            </div>
          </div>
        </section>

        <section className="stats-strip">
          <div className="container stats-grid">
            <div><strong>01</strong><span>Centralized academic data</span></div>
            <div><strong>02</strong><span>Automatic conflict checks</span></div>
            <div><strong>03</strong><span>Human approval workflow</span></div>
            <div><strong>04</strong><span>Shareable timetable outputs</span></div>
          </div>
        </section>

        <section className="section section-features" id="features">
          <div className="container">
            <div className="section-heading">
              <div className="eyebrow">BUILT FOR ACADEMIC TEAMS</div>
              <h2>Everything needed to plan<br /><span>a better timetable.</span></h2>
              <p>From workload preparation to final approval, keep the important scheduling work connected.</p>
            </div>
            <div className="feature-grid">
              {features.map(({ icon: Icon, title, description, tone }) => (
                <article className="feature-card" key={title}>
                  <div className={`feature-icon tone-${tone}`}><Icon size={22} /></div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <a href="#workflow" className="text-link">Learn more <ChevronRight size={15} /></a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section workflow-section" id="workflow">
          <div className="container workflow-layout">
            <div className="workflow-intro">
              <div className="eyebrow">A CLEAR PROCESS</div>
              <h2>From academic data<br />to an approved plan.</h2>
              <p>Give each role a clear responsibility, while keeping timetable decisions visible and traceable.</p>
              <div className="workflow-note">
                <div className="note-icon"><LockKeyhole size={19} /></div>
                <div><strong>Controlled access</strong><span>Users see tools and records according to their approved role and department.</span></div>
              </div>
            </div>
            <div className="workflow-steps">
              {workflow.map((step, index) => (
                <article className="workflow-step" key={step.number}>
                  <div className="step-number">{step.number}</div>
                  <div className="step-content">
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                  {index < workflow.length - 1 && <div className="step-connector" />}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section optimization-section" id="optimization">
          <div className="container optimization-grid">
            <div className="optimization-copy">
              <div className="eyebrow">SMARTER BY DESIGN</div>
              <h2>Not just a timetable.<br /><span>A set of rules, respected.</span></h2>
              <p>The scheduler must satisfy essential rules first, then seek a more balanced and convenient schedule.</p>
              <ul className="check-list">
                <li><CheckCircle2 size={18} /> One teacher cannot teach two classes at once.</li>
                <li><CheckCircle2 size={18} /> A room or lab cannot be double-booked.</li>
                <li><CheckCircle2 size={18} /> Practical sessions occupy consecutive periods.</li>
                <li><CheckCircle2 size={18} /> Faculty workload and availability are considered.</li>
              </ul>
            </div>
            <div className="optimization-card">
              <div className="optimization-card-header">
                <div><span className="tiny-label">ILLUSTRATIVE EXAMPLE</span><h3>Conflict check</h3></div>
                <span className="status-tag"><CheckCircle2 size={14} /> Rules checked</span>
              </div>
              <div className="conflict-row conflict-bad">
                <div className="conflict-symbol"><X size={17} /></div>
                <div className="conflict-main"><strong>Before validation</strong><span>Same faculty assigned to two divisions at 10:00 AM</span></div>
                <span className="conflict-label">Conflict</span>
              </div>
              <div className="conflict-arrow"><ArrowDownRight size={20} /><span>Scheduler checks constraints</span></div>
              <div className="conflict-row conflict-good">
                <div className="conflict-symbol"><Check size={17} /></div>
                <div className="conflict-main"><strong>After adjustment</strong><span>One session moved to an available period</span></div>
                <span className="resolved-label">Resolved</span>
              </div>
              <div className="optimization-footnote"><CircleHelp size={15} /> Example only. Actual results depend on the academic data and scheduling rules provided.</div>
            </div>
          </div>
        </section>

        <section className="section technology-section" id="technology">
          <div className="container technology-grid">
            <div className="technology-visual">
              <div className="tech-panel">
                <div className="tech-panel-header"><span className="tech-dot" /><span>Scheduling pipeline</span><span className="tech-status">Concept</span></div>
                <div className="tech-node"><span className="tech-node-icon"><FileText size={19} /></span><div><strong>Academic documents</strong><small>Syllabus · Calendar · Workload</small></div></div>
                <div className="tech-link-line" />
                <div className="tech-node"><span className="tech-node-icon purple"><BrainCircuit size={19} /></span><div><strong>Document understanding</strong><small>Extract and retrieve relevant context</small></div></div>
                <div className="tech-link-line" />
                <div className="tech-node"><span className="tech-node-icon green"><Layers3 size={19} /></span><div><strong>Constraint optimizer</strong><small>Check rules and search for valid schedules</small></div></div>
                <div className="tech-link-line" />
                <div className="tech-node"><span className="tech-node-icon amber"><CalendarCheck2 size={19} /></span><div><strong>Reviewable timetable</strong><small>Draft · Feedback · Approval</small></div></div>
              </div>
            </div>
            <div className="technology-copy">
              <div className="eyebrow">AI WITH A PURPOSE</div>
              <h2>Use AI to understand documents. Use rules to schedule.</h2>
              <p>Retrieval-Augmented Generation (RAG) can help find relevant information in uploaded academic documents and make that context easier to review.</p>
              <p>The optimization engine handles timetable constraints. RAG supports document understanding; it does not replace scheduling rules or HOD approval.</p>
              <div className="tech-tags"><span>RAG</span><span>Constraint optimization</span><span>PDF & spreadsheet input</span><span>Human review</span></div>
            </div>
          </div>
        </section>

        <section className="section roles-section" id="roles">
          <div className="container">
            <div className="section-heading">
              <div className="eyebrow">ROLE-BASED WORKSPACE</div>
              <h2>One platform. <span>Clear responsibilities.</span></h2>
              <p>Each role has a focused workspace, with permissions assigned through the approval process.</p>
            </div>
            <div className="roles-grid">
              <article className="role-card">
                <div className="role-icon role-blue"><CalendarCheck2 size={23} /></div>
                <h3>Academic Coordinator</h3>
                <p>Prepares academic data, generates and edits timetable drafts, checks conflicts, and submits for review.</p>
                <span className="role-tag">Build & submit</span>
              </article>
              <article className="role-card role-featured">
                <div className="role-icon role-purple"><GraduationCap size={23} /></div>
                <h3>Head of Department</h3>
                <p>Manages department access, workload and subject plans, then reviews, returns or approves timetable drafts.</p>
                <span className="role-tag">Manage & approve</span>
              </article>
              <article className="role-card">
                <div className="role-icon role-green"><Users size={23} /></div>
                <h3>Staff / Faculty</h3>
                <p>Views assigned subjects, personal teaching schedules, workload information and timetable updates.</p>
                <span className="role-tag">View & respond</span>
              </article>
            </div>
            <div className="approval-banner">
              <div className="approval-icon"><ShieldCheck size={24} /></div>
              <div><strong>Access is approved—not self-assigned.</strong><p>HOD authority is granted by the web-app host. HODs can authorize Academic Coordinators and approve faculty access within their department.</p></div>
            </div>
          </div>
        </section>

        <section className="final-cta">
          <div className="container final-cta-inner">
            <div className="cta-decoration"><CalendarDays size={40} /></div>
            <div>
              <div className="eyebrow">ACADEMIC PLANNING, ORGANIZED</div>
              <h2>Make timetable planning more manageable.</h2>
              <p>Bring workload, resources, scheduling rules and review into one connected process.</p>
            </div>
            <button className="button button-light" onClick={openAccessNote}>Faculty access <ArrowRight size={17} /></button>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-main">
          <Logo />
          <p>AI-Powered Timetable Scheduler System</p>
          <div className="footer-links"><a href="#features">Features</a><a href="#workflow">Workflow</a><a href="#technology">Technology</a></div>
        </div>
        <div className="container footer-bottom">
          <span>Academic planning support for colleges.</span>
          <span>Project prototype · Login and scheduling services will be connected in later steps.</span>
        </div>
      </footer>

      
{showAccessNote && (
  <div
    className="modal-backdrop"
    role="presentation"
    onClick={() => setShowAccessNote(false)}
  >
    <div
      className="access-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="access-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button
        className="modal-close"
        aria-label="Close"
        onClick={() => setShowAccessNote(false)}
      >
        <X size={20} />
      </button>

      <div className="modal-icon">
        <LockKeyhole size={25} />
      </div>

      <h2 id="access-title">Faculty Login</h2>

      <p>
        Sign in to access your faculty dashboard, view your timetable,
        and manage your academic activities.
      </p>

      <button
        className="button button-primary modal-action"
        onClick={() => {
          setShowAccessNote(false);
          window.location.href = "/login";
        }}
      >
        Continue to Login
      </button>
    </div>
  </div>
)}

    </div>
  );
}
