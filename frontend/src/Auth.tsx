
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import "./Auth.css";

export default function Auth() {
  const navigate = useNavigate();

  const [activeForm, setActiveForm] = useState<"login" | "register">("login");
  const [loginRole, setLoginRole] = useState("faculty");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [department, setDepartment] = useState("");
  const [role, setRole] = useState("faculty");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [registrationStep, setRegistrationStep] = useState(1);
  const [collegeName, setCollegeName] = useState("");
  const [educationLevel, setEducationLevel] = useState("");
  const [programme, setProgramme] = useState("");
  const [branch, setBranch] = useState("");

 
async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();
  setNotice("");

  try {
    const response = await fetch("http://127.0.0.1:8000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: loginEmail,
        password: loginPassword,
        role: loginRole,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        typeof data.detail === "string" ? data.detail : "Login failed."
      );
    }

    const dashboardRoutes: Record<string, string> = {
      faculty: "/dashboard/faculty",
      hod: "/dashboard/hod",
      coordinator: "/dashboard/coordinator",
    };

    const destination = dashboardRoutes[data.role];

    if (!destination) {
      throw new Error(`Unrecognized login role: ${data.role ?? "missing role"}.`);
    }

    // Save the token only if the backend actually returns one.
    if (typeof data.access_token === "string" && data.access_token) {
      sessionStorage.setItem("access_token", data.access_token);
    }

    sessionStorage.setItem(
      "auth_user",
      JSON.stringify({
        user_id: data.user_id,
        full_name: data.full_name,
        role: data.role,
        department: data.department,
      })
    );

    navigate(destination, { replace: true });
  } catch (error) {
    setNotice(
      error instanceof Error
        ? error.message
        : "Could not connect to the backend. Make sure FastAPI is running."
    );
  }
}

  async function handleRegister(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!collegeName.trim() || !educationLevel || !programme || !branch) {
      setNotice("Please complete all academic details before submitting.");
      return;
    }

    if (password.length < 8) {
      setNotice("Please use a password with at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setNotice("The passwords do not match. Please check them and try again.");
      return;
    }

    setNotice("");

    try {
      const response = await fetch("http://127.0.0.1:8000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email: registerEmail,
          mobile,
          department: branch || department,
          college_name: collegeName,
          education_level: educationLevel,
          programme,
          branch,
          role,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Registration failed.");
      }

      setNotice(
        data.message ||
          "Registration submitted. Your account is awaiting approval."
      );

      setActiveForm("login");
      setLoginEmail(registerEmail);
      setLoginRole(role);
      setLoginPassword("");
      setPassword("");
      setConfirmPassword("");
      setCollegeName("");
      setEducationLevel("");
      setProgramme("");
      setBranch("");
      setRegistrationStep(1);
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Could not connect to the backend. Make sure FastAPI is running."
      );
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-container">
        <a
          className="auth-back-home"
          href="/"
          aria-label="Back to homepage"
        >
          <span className="auth-logo-mark">
            <CalendarDays size={22} />
          </span>
          <span className="auth-logo-copy">
            <strong>AI Timetable</strong>
            <small>SMART ACADEMIC PLANNING</small>
          </span>
        </a>

        <header className="auth-page-heading">
          <span className="auth-eyebrow">
            <span /> SECURE COLLEGE WORKSPACE
          </span>
          <h1>Welcome to your academic workspace</h1>
          <p>
            Sign in to continue, or request an account to join your department.
          </p>
        </header>

        <div className="auth-toggle" role="tablist" aria-label="Choose authentication form">
          <button
            type="button"
            role="tab"
            aria-selected={activeForm === "login"}
            className={activeForm === "login" ? "active" : ""}
            onClick={() => {
              setActiveForm("login");
              setNotice("");
            }}
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeForm === "register"}
            className={activeForm === "register" ? "active" : ""}
            onClick={() => {
              setActiveForm("register");
              setNotice("");
            }}
          >
            Registration
          </button>
        </div>

        <section className="auth-panels" aria-label="Login and registration">
          {activeForm === "login" && (
            <section
              className="auth-card login-card"
              aria-labelledby="login-title"
            >
              <div className="auth-card-heading">
                <span className="auth-icon">
                  <LockKeyhole size={21} />
                </span>
                <div>
                  <span className="auth-card-kicker">
                    ALREADY HAVE AN ACCOUNT?
                  </span>
                  <h2 id="login-title">Login</h2>
                  <p>Access your approved workspace.</p>
                </div>
              </div>

              <form className="auth-form" onSubmit={handleLogin}>
                <label htmlFor="login-email">Official email address</label>
                <div className="auth-input-wrap">
                  <Mail size={18} aria-hidden="true" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="username"
                    placeholder="you@college.edu"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                  />
                </div>

                <label htmlFor="login-role">Login role</label>
                <div className="auth-field">
                  <select
                    id="login-role"
                    value={loginRole}
                    onChange={(e) => setLoginRole(e.target.value)}
                    required
                  >
                    <option value="hod">HOD</option>
                    <option value="coordinator">
                      AC — Academic Coordinator
                    </option>
                    <option value="faculty">Faculty</option>
                  </select>
                </div>

                <label htmlFor="login-password">Password</label>
                <div className="auth-input-wrap">
                  <LockKeyhole size={18} aria-hidden="true" />
                  <input
                    id="login-password"
                    type={showLoginPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                  <button
                    className="auth-password-toggle"
                    type="button"
                    onClick={() =>
                      setShowLoginPassword((value) => !value)
                    }
                    aria-label={
                      showLoginPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showLoginPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                <button className="auth-submit" type="submit">
                  Login to workspace <ArrowRight size={18} />
                </button>
              </form>

              <div className="auth-role-note">
                <ShieldCheck size={18} />
                <p>
                  <strong>Approved access only</strong>
                  <span>
                    Sign in with the role and department assigned to your
                    account.
                  </span>
                </p>
              </div>

              <div className="auth-role-chips">
                <span>
                  <Users size={15} /> Faculty
                </span>
                <span>
                  <CalendarDays size={15} /> Coordinator
                </span>
                <span>
                  <ShieldCheck size={15} /> HOD
                </span>
              </div>
            </section>
          )}

          {activeForm === "register" && (
            <section
              className="auth-card registration-card"
              aria-labelledby="registration-title"
            >
              <div className="auth-card-heading">
                <span className="auth-icon auth-icon-blue">
                  <UserRound size={21} />
                </span>
                <div>
                  <span className="auth-card-kicker">NEW TO THE PLATFORM?</span>
                  <h2 id="registration-title">Registration</h2>
                  <p>Request access to your department workspace.</p>
                </div>
              </div>

              <div className="registration-progress" aria-label={`Registration step ${registrationStep} of 2`}>
                <div className="registration-progress-track"><span style={{ width: registrationStep === 1 ? "50%" : "100%" }} /></div>
                <div className="registration-progress-labels"><span className={registrationStep === 1 ? "current" : "complete"}>1. Account details</span><span className={registrationStep === 2 ? "current" : ""}>2. Academic details</span></div>
              </div>

              <form className="auth-form registration-form" onSubmit={handleRegister}>
                {registrationStep === 1 ? (
                  <div className="registration-step" key="account-step">
                    <div className="auth-field-grid">
                      <div className="auth-field"><label htmlFor="full-name">Full name</label><input id="full-name" type="text" autoComplete="name" placeholder="Your full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required /></div>
                      <div className="auth-field"><label htmlFor="register-mobile">Mobile number</label><input id="register-mobile" type="tel" autoComplete="tel" inputMode="tel" placeholder="Mobile number" pattern="[0-9+\-\s()]{10,16}" value={mobile} onChange={(e) => setMobile(e.target.value)} required /></div>
                    </div>
                    <label htmlFor="register-email">Official email address</label>
                    <div className="auth-input-wrap"><Mail size={18} aria-hidden="true" /><input id="register-email" type="email" autoComplete="email" placeholder="you@college.edu" value={registerEmail} onChange={(e) => setRegisterEmail(e.target.value)} required /></div>
                    <div className="auth-field-grid">
                      <div className="auth-field"><label htmlFor="requested-role">Request role</label><select id="requested-role" value={role} onChange={(e) => setRole(e.target.value)} required><option value="faculty">Teaching Faculty</option><option value="coordinator">AC — Academic Coordinator</option><option value="hod">HOD</option></select></div>
                      <div className="auth-field"><label htmlFor="register-password">Password (8+ characters)</label><div className="auth-password-field"><input id="register-password" type={showRegisterPassword ? "text" : "password"} autoComplete="new-password" minLength={8} placeholder="Create password" value={password} onChange={(e) => setPassword(e.target.value)} required /><button className="auth-password-toggle" type="button" onClick={() => setShowRegisterPassword((value) => !value)} aria-label={showRegisterPassword ? "Hide password" : "Show password"}>{showRegisterPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></div>
                    </div>
                    <div className="auth-field"><label htmlFor="confirm-password">Confirm password</label><input id="confirm-password" type="password" autoComplete="new-password" minLength={8} placeholder="Re-enter password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required /></div>
                    <button className="auth-submit" type="button" onClick={() => { if (!fullName.trim() || !mobile.trim() || !registerEmail.trim() || !password || !confirmPassword) { setNotice("Please complete all account details before continuing."); return; } if (password.length < 8) { setNotice("Please use a password with at least 8 characters."); return; } if (password !== confirmPassword) { setNotice("The passwords do not match. Please check them and try again."); return; } setNotice(""); setRegistrationStep(2); }} >Next: Academic details <ArrowRight size={18} /></button>
                  </div>
                ) : (
                  <div className="registration-step" key="academic-step">
                    <div className="auth-step-intro"><span className="auth-icon"><CalendarDays size={20} /></span><div><h3>Academic identity</h3><p>Select your institution and the academic programme you belong to.</p></div></div>
                    <div className="auth-field"><label htmlFor="college-name">College / Institution name</label><input id="college-name" type="text" placeholder="Enter your college or institution name" value={collegeName} onChange={(e) => setCollegeName(e.target.value)} required /></div>
                    <div className="auth-field-grid">
                      <div className="auth-field"><label htmlFor="education-level">Degree / Education level</label><select id="education-level" value={educationLevel} onChange={(e) => { setEducationLevel(e.target.value); setProgramme(""); setBranch(""); setDepartment(""); }} required><option value="">Select level</option><option value="UG">UG — Undergraduate</option><option value="PG">PG — Postgraduate</option><option value="Diploma">Diploma</option><option value="HSC">HSC — 11th / 12th</option><option value="SSC">SSC — School education</option><option value="Other">Other</option></select></div>
                      <div className="auth-field"><label htmlFor="programme">Programme</label><select id="programme" value={programme} onChange={(e) => { setProgramme(e.target.value); setBranch(""); setDepartment(""); }} required disabled={!educationLevel}><option value="">Select programme</option>{(educationLevel === "UG" ? ["BTech / BE", "BCA", "BSc", "BCom", "BBA", "BA"] : educationLevel === "PG" ? ["MCA", "MTech / ME", "MSc", "MCom", "MBA", "MA"] : educationLevel === "Diploma" ? ["Diploma in Engineering", "Other Diploma"] : educationLevel === "HSC" ? ["11th Standard", "12th Standard"] : educationLevel === "SSC" ? ["School Standard"] : educationLevel === "Other" ? ["Other Programme"] : []).map((item) => <option key={item} value={item}>{item}</option>)}</select></div>
                    </div>
                    <div className="auth-field"><label htmlFor="branch">Department / Branch / Stream</label><select id="branch" value={branch} onChange={(e) => { setBranch(e.target.value); setDepartment(e.target.value); }} required disabled={!programme}><option value="">Select branch / stream</option>{((programme.includes("BTech") || programme.includes("BE") || programme.includes("MTech") || programme.includes("ME") || programme.includes("Diploma in Engineering")) ? ["Computer Engineering", "Information Technology", "AI & Machine Learning", "Electronics & Telecommunication", "Electrical Engineering", "Mechanical Engineering", "Civil Engineering", "Other"] : programme === "11th Standard" || programme === "12th Standard" ? ["Science", "Commerce", "Arts"] : ["General / No separate branch", "Computer Applications", "AI & Machine Learning", "Other"]).map((item) => <option key={item} value={item}>{item}</option>)}</select><span className="auth-field-help">Choose “General / No separate branch” if your programme has no separate branch.</span></div>
                    <div className="auth-approval-note"><ShieldCheck size={17} /><p><strong>Approval required.</strong> Your account remains pending until approved by the authorized reviewer.</p></div>
                    <div className="registration-step-actions"><button className="auth-secondary-button" type="button" onClick={() => { setNotice(""); setRegistrationStep(1); }}><span aria-hidden="true">←</span> Back</button><button className="auth-submit" type="submit">Submit registration <ArrowRight size={18} /></button></div>
                  </div>
                )}
              </form>
            </section>
          )}
        </section>

        {notice && (
          <div className="auth-notice" role="status">
            <CheckCircle2 size={18} />
            <p>{notice}</p>
            <button
              type="button"
              onClick={() => setNotice("")}
              aria-label="Dismiss message"
            >
              ×
            </button>
          </div>
        )}

        <footer className="auth-footer">
          AI-Powered Timetable Scheduler System <span>•</span> College
          workspace
        </footer>
      </div>
    </main>
  );
}
