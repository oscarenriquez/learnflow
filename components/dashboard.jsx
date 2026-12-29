"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Clock3,
  Flame,
  LogOut,
  Search,
  Target,
  TrendingUp,
  PauseCircle,
  PlayCircle,
  Square,
} from "lucide-react";
import { completedCount, weekCount, dueCount } from "../lib/progress.mjs";
import { nextLesson } from "../lib/curriculum.mjs";
import { browserClient } from "../lib/supabase-browser";
export default function Dashboard({
  user,
  weeks,
  progress,
  profile,
  loadError,
}) {
  const [query, setQuery] = useState("");
  const [phase, setPhase] = useState("all");
  const [startDate, setStartDate] = useState(profile?.start_date || "");
  const [saving, setSaving] = useState(false);
  const [savedStartDate, setSavedStartDate] = useState(
    profile?.start_date || "",
  );
  const [message, setMessage] = useState("");
  const [signOutError, setSignOutError] = useState("");
  const [tracking, setTracking] = useState({
    tracking_status: profile?.tracking_status || "active",
    tracking_paused_on: profile?.tracking_paused_on || null,
    paused_days: profile?.paused_days || 0,
  });
  const [trackingBusy, setTrackingBusy] = useState(false);
  const [trackingMessage, setTrackingMessage] = useState("");
  const router = useRouter();
  const count = completedCount(progress);
  const next = nextLesson(weeks, progress);
  const due = dueCount(progress, savedStartDate, new Date(), tracking);
  const currentWeek = next?.week.number || 78;
  const filtered = weeks.filter(
    (w) =>
      (phase === "all" || Math.ceil(w.number / 13) === Number(phase)) &&
      `${w.title} ${w.project}`.toLowerCase().includes(query.toLowerCase()),
  );
  async function saveDate() {
    if (saving || loadError || startDate === savedStartDate) return;
    setSaving(true);
    setMessage("");
    const { error } = await browserClient()
      .from("profiles")
      .update({ start_date: startDate || null })
      .eq("id", user.id)
      .select("start_date")
      .single();
    setSaving(false);
    if (error) setMessage("Could not save your start date. Please retry.");
    else setSavedStartDate(startDate);
  }
  async function changeTracking(nextStatus) {
    if (trackingBusy || loadError) return;
    setTrackingBusy(true);
    setTrackingMessage("");
    const { data, error } = await browserClient().rpc("set_tracking_status", {
      next_status: nextStatus,
    });
    setTrackingBusy(false);
    if (error || !data) {
      setTrackingMessage("Could not update tracking. Please retry.");
      return;
    }
    setTracking({
      tracking_status: data.tracking_status,
      tracking_paused_on: data.tracking_paused_on,
      paused_days: data.paused_days,
    });
    router.refresh();
  }
  async function signOut() {
    setSignOutError("");
    const { error } = await browserClient().auth.signOut();
    if (error) {
      setSignOutError("Could not sign out. Please retry.");
      return;
    }
    router.push("/login");
    router.refresh();
  }
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="side-brand" href="/dashboard">
          <span className="brand-icon">N</span>
          <span>
            NEURAFLOW <b>LEARN</b>
          </span>
        </Link>
        <p className="side-label">WORKSPACE</p>
        <nav className="side-nav" aria-label="Main navigation">
          <Link className="active" href="/dashboard">
            <Target size={19} /> Overview
          </Link>
          <a href="#curriculum">
            <BookOpen size={19} /> Curriculum
          </a>
          <a href="#schedule">
            <CalendarDays size={19} /> Schedule
          </a>
        </nav>
        <div className="side-bottom">
          <div className="side-help">
            <CircleHelp size={21} />
            <strong>Made for deliberate practice</strong>
            <p>
              Track evidence, not just hours. Your progress is private to your
              account.
            </p>
          </div>
          {signOutError && <p role="alert">{signOutError}</p>}
          <button className="side-signout" onClick={signOut}>
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="mobile-brand">
            <span className="brand-icon">N</span> LEARNFLOW
          </div>
          <div className="topbar-right">
            <span className="top-date">18-MONTH ENGINEERING TRACK</span>
            <div className="avatar">
              {(profile?.display_name || user.email || "L")[0].toUpperCase()}
            </div>
          </div>
        </header>
        <div className="content-wrap">
          <div className="page-heading">
            <div>
              <p className="eyebrow">YOUR LEARNING DASHBOARD</p>
              <h1>
                Keep building momentum<span className="heading-dot">.</span>
              </h1>
              <p>
                Welcome back
                {profile?.display_name ? `, ${profile.display_name}` : ""}. Your
                next meaningful step is ready.
              </p>
            </div>
            <div className="track-pill">
              <span className="pulse-dot" />{" "}
              {tracking.tracking_status === "active"
                ? "TRACK IN PROGRESS"
                : `TRACK ${tracking.tracking_status.toUpperCase()}`}
            </div>
          </div>
          {loadError && (
            <div className="alert" role="alert">
              Progress could not load. Check the Supabase setup and refresh.
            </div>
          )}
          <section className="hero-grid">
            <div className="next-card">
              <div className="next-card-top">
                <span className="eyebrow light">
                  {tracking.tracking_status === "active"
                    ? "CONTINUE LEARNING"
                    : "YOUR PLACE IS SAVED"}
                </span>
                <span className="week-chip">
                  WEEK {String(currentWeek).padStart(2, "0")} / 78
                </span>
              </div>
              <h2>{next ? next.week.title : "Track complete"}</h2>
              <p>
                {next
                  ? `${next.day.day} · ${next.day.evidence}`
                  : "Every session is complete. Review your evidence and prepare your final defense."}
              </p>
              <div className="next-card-bottom">
                <div className="next-meta">
                  <Clock3 size={17} /> 3h session <span>·</span>{" "}
                  {next?.day.day || "Complete"}
                </div>
                <a
                  className="button white"
                  href={
                    next
                      ? `/week/${next.week.number}?day=${next.dayNumber}`
                      : "/week/78"
                  }
                >
                  {next ? "Continue lesson" : "Review final week"}{" "}
                  <ChevronRight size={17} />
                </a>
              </div>
              <div className="hero-orbit orbit-one" />
              <div className="hero-orbit orbit-two" />
            </div>
            <div className="progress-card">
              <div className="metric-icon blue">
                <TrendingUp size={22} />
              </div>
              <span className="metric-label">OVERALL PROGRESS</span>
              <div className="big-number">
                {Math.round((count / 546) * 100)}
                <span>%</span>
              </div>
              <div className="progress-track">
                <span style={{ width: `${(count / 546) * 100}%` }} />
              </div>
              <p>{count} of 546 sessions completed</p>
            </div>
          </section>
          <section className="stat-grid" aria-label="Learning statistics">
            <div className="stat-card">
              <span className="metric-icon violet">
                <CheckCircle2 size={21} />
              </span>
              <div>
                <strong>{count}</strong>
                <p>Sessions completed</p>
              </div>
            </div>
            <div className="stat-card">
              <span className="metric-icon amber">
                <Flame size={21} />
              </span>
              <div>
                <strong>{Math.floor(count / 7)}</strong>
                <p>Weeks of practice</p>
              </div>
            </div>
            <div className="stat-card">
              <span className="metric-icon mint">
                <CalendarDays size={21} />
              </span>
              <div>
                <strong>{due}</strong>
                <p>Sessions to revisit</p>
              </div>
            </div>
            <div className="stat-card">
              <span className="metric-icon sky">
                <Target size={21} />
              </span>
              <div>
                <strong>{Math.max(0, 546 - count)}</strong>
                <p>Sessions remaining</p>
              </div>
            </div>
          </section>
          <section className="insight-grid" id="schedule">
            <div className="insight-card">
              <div className="section-title">
                <div>
                  <p className="eyebrow">YOUR SCHEDULE</p>
                  <h2>Stay on course</h2>
                </div>
                <CalendarDays size={20} />
              </div>
              <p className="muted">
                Set your own start date. Pausing or stopping freezes reminders
                until you resume.
              </p>
              <label className="date-label">
                Track start date
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </label>
              <button
                className="button secondary"
                disabled={saving || loadError || startDate === savedStartDate}
                onClick={saveDate}
              >
                {saving ? "Saving…" : "Save start date"}
              </button>
              {message && (
                <p role="alert" className="form-message">
                  {message}
                </p>
              )}
              <div className="tracking-actions" aria-label="Track controls">
                {tracking.tracking_status === "active" ? (
                  <>
                    <button
                      className="button secondary"
                      disabled={trackingBusy || loadError}
                      onClick={() => changeTracking("paused")}
                    >
                      <PauseCircle size={17} /> Pause tracking
                    </button>
                    <button
                      className="button secondary"
                      disabled={trackingBusy || loadError}
                      onClick={() => changeTracking("stopped")}
                    >
                      <Square size={17} /> Stop tracking
                    </button>
                  </>
                ) : (
                  <button
                    className="button primary"
                    disabled={trackingBusy || loadError}
                    onClick={() => changeTracking("active")}
                  >
                    <PlayCircle size={17} /> Resume tracking
                  </button>
                )}
              </div>
              {trackingMessage && (
                <p role="alert" className="form-message">
                  {trackingMessage}
                </p>
              )}
              {tracking.tracking_status !== "active" ? (
                <div className="reminder calm">
                  <PauseCircle size={18} />
                  <span>
                    Tracking is {tracking.tracking_status}. Your notes,
                    progress, and next lesson are saved. Reminders are frozen.
                  </span>
                </div>
              ) : due > 0 ? (
                <div className="reminder">
                  <Clock3 size={18} />
                  <span>
                    {due} planned{" "}
                    {due === 1 ? "session needs" : "sessions need"} your
                    attention. Resume with the next unfinished lesson.
                  </span>
                </div>
              ) : (
                <div className="reminder calm">
                  <CheckCircle2 size={18} />
                  <span>You are up to date with your selected start date.</span>
                </div>
              )}
            </div>
            <div className="insight-card suggestion-card">
              <div className="section-title">
                <div>
                  <p className="eyebrow">SUGGESTED NEXT STEP</p>
                  <h2>Practice with purpose</h2>
                </div>
                <Target size={20} />
              </div>
              <p className="muted">
                {next?.week.question ||
                  "Review your completed work and document what you would improve."}
              </p>
              <div className="suggestion-foot">
                <span>From week {String(currentWeek).padStart(2, "0")}</span>
                <a href={`/week/${currentWeek}`}>
                  Open week <ChevronRight size={16} />
                </a>
              </div>
            </div>
          </section>
          <section className="curriculum-section" id="curriculum">
            <div className="section-title curriculum-title">
              <div>
                <p className="eyebrow">THE COMPLETE ROADMAP</p>
                <h2>Explore the curriculum</h2>
                <p>
                  78 weeks. One connected path from fundamentals to technical
                  leadership.
                </p>
              </div>
            </div>
            <div className="filters">
              <div className="search-field">
                <Search size={18} />
                <input
                  aria-label="Search weeks"
                  placeholder="Search topics or projects"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="phase-filter">
                <label htmlFor="phase">Phase</label>
                <select
                  id="phase"
                  value={phase}
                  onChange={(e) => setPhase(e.target.value)}
                >
                  <option value="all">All phases</option>
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      Phase {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="week-grid">
              {filtered.map((w) => {
                const done = weekCount(progress, w.number);
                const isCurrent = w.number === currentWeek;
                return (
                  <a
                    className={`week-card ${isCurrent ? "current" : ""}`}
                    href={`/week/${w.number}`}
                    key={w.number}
                  >
                    <div className="week-card-top">
                      <span>WEEK {String(w.number).padStart(2, "0")}</span>
                      {done === 7 ? (
                        <span className="status complete">Complete</span>
                      ) : isCurrent ? (
                        <span className="status active">In progress</span>
                      ) : (
                        <span className="status">{done}/7 days</span>
                      )}
                    </div>
                    <h3>{w.title}</h3>
                    <p>{w.project}</p>
                    <div className="week-card-bottom">
                      <div className="mini-progress">
                        <span style={{ width: `${(done / 7) * 100}%` }} />
                      </div>
                      <ChevronRight size={18} />
                    </div>
                  </a>
                );
              })}
            </div>
            {filtered.length === 0 && (
              <p className="empty-state">No weeks match that search.</p>
            )}
          </section>
          <footer className="footer">
            NEURAFLOW STUDIO <span>·</span> Learn with evidence. Grow with
            intention.
          </footer>
        </div>
      </main>
    </div>
  );
}
