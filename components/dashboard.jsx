"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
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
import { LanguageToggle, useLanguage, dayName, contentText } from "../lib/i18n";
export default function Dashboard({
  user,
  weeks,
  progress,
  profile,
  loadError,
  initialLanguage,
}) {
  const { language, changeLanguage, t } = useLanguage(initialLanguage);
  const [query, setQuery] = useState("");
  const [phase, setPhase] = useState("all");
  const [startDate, setStartDate] = useState(profile?.elite_start_date || "");
  const [saving, setSaving] = useState(false);
  const [savedStartDate, setSavedStartDate] = useState(
    profile?.elite_start_date || "",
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
      `${w.title} ${w.title_en || ""} ${w.project}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  async function saveDate() {
    if (saving || loadError || startDate === savedStartDate) return;
    setSaving(true);
    setMessage("");
    const { error } = await browserClient()
      .from("profiles")
      .update({ elite_start_date: startDate || null })
      .eq("id", user.id)
      .select("elite_start_date")
      .single();
    setSaving(false);
    if (error) setMessage(t.saveDateError);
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
      setTrackingMessage(t.trackingError);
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
      setSignOutError(t.signOutError);
      return;
    }
    router.push("/login");
    router.refresh();
  }
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="side-brand" href="/dashboard">
          <Image
            className="brand-icon-image"
            src="/brand-mark.svg"
            alt=""
            width={34}
            height={34}
          />
          <span>
            NEURAFLOW <b>LEARN</b>
          </span>
        </Link>
        <p className="side-label">{t.workspace}</p>
        <nav className="side-nav" aria-label={t.workspace}>
          <Link className="active" href="/dashboard">
            <Target size={19} /> {t.overview}
          </Link>
          <a href="#curriculum">
            <BookOpen size={19} /> {t.curriculum}
          </a>
          <a href="#schedule">
            <CalendarDays size={19} /> {t.schedule}
          </a>
        </nav>
        <div className="side-bottom">
          <div className="side-help">
            <CircleHelp size={21} />
            <strong>{t.practice}</strong>
            <p>{t.privacy}</p>
          </div>
          {signOutError && <p role="alert">{signOutError}</p>}
          <button className="side-signout" onClick={signOut}>
            <LogOut size={17} /> {t.signOut}
          </button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="mobile-brand">
            <Image
              className="brand-icon-image"
              src="/brand-mark.svg"
              alt=""
              width={34}
              height={34}
            />{" "}
            LEARNFLOW
          </div>
          <div className="topbar-right">
            <span className="top-date">{t.trackName}</span>
            <LanguageToggle language={language} onChange={changeLanguage} />
            <div className="avatar">
              {(profile?.display_name || user.email || "L")[0].toUpperCase()}
            </div>
          </div>
        </header>
        <div className="content-wrap">
          <div className="page-heading">
            <div>
              <p className="eyebrow">{t.dashboardLabel}</p>
              <h1>
                {t.dashboardTitle}
                <span className="heading-dot">.</span>
              </h1>
              <p>
                {t.welcome}
                {profile?.display_name ? `, ${profile.display_name}` : ""}.{" "}
                {t.nextStepReady}
              </p>
            </div>
            <div className="track-pill">
              <span className="pulse-dot" />{" "}
              {t[tracking.tracking_status] || t.active}
            </div>
          </div>
          {loadError && (
            <div className="alert" role="alert">
              {t.progressError}
            </div>
          )}
          <section className="hero-grid">
            <div className="next-card">
              <div className="next-card-top">
                <span className="eyebrow light">
                  {tracking.tracking_status === "active"
                    ? t.continueLearning
                    : t.placeSaved}
                </span>
                <span className="week-chip">
                  {t.week.toUpperCase()} {String(currentWeek).padStart(2, "0")}{" "}
                  / 78
                </span>
              </div>
              <h2>
                {next
                  ? contentText(next.week, "title", language)
                  : t.trackComplete}
              </h2>
              <p>
                {next
                  ? `${dayName(next.day.day, language)} · ${contentText(next.day, "evidence", language)}`
                  : t.allComplete}
              </p>
              <div className="next-card-bottom">
                <div className="next-meta">
                  <Clock3 size={17} /> {t.session} <span>·</span>{" "}
                  {next ? dayName(next.day.day, language) : t.complete}
                </div>
                <a
                  className="button white"
                  href={
                    next
                      ? `/week/${next.week.number}?day=${next.dayNumber}`
                      : "/week/78"
                  }
                >
                  {next ? t.continueLesson : t.reviewFinalWeek}{" "}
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
              <span className="metric-label">{t.overallProgress}</span>
              <div className="big-number">
                {Math.round((count / 546) * 100)}
                <span>%</span>
              </div>
              <div className="progress-track">
                <span style={{ width: `${(count / 546) * 100}%` }} />
              </div>
              <p>
                {count} {t.ofSessions}
              </p>
            </div>
          </section>
          <section className="stat-grid" aria-label={t.stats}>
            <div className="stat-card">
              <span className="metric-icon violet">
                <CheckCircle2 size={21} />
              </span>
              <div>
                <strong>{count}</strong>
                <p>{t.sessionsCompleted}</p>
              </div>
            </div>
            <div className="stat-card">
              <span className="metric-icon amber">
                <Flame size={21} />
              </span>
              <div>
                <strong>{Math.floor(count / 7)}</strong>
                <p>{t.weeksOfPractice}</p>
              </div>
            </div>
            <div className="stat-card">
              <span className="metric-icon mint">
                <CalendarDays size={21} />
              </span>
              <div>
                <strong>{due}</strong>
                <p>{t.revisit}</p>
              </div>
            </div>
            <div className="stat-card">
              <span className="metric-icon sky">
                <Target size={21} />
              </span>
              <div>
                <strong>{Math.max(0, 546 - count)}</strong>
                <p>{t.remaining}</p>
              </div>
            </div>
          </section>
          <section className="insight-grid" id="schedule">
            <div className="insight-card">
              <div className="section-title">
                <div>
                  <p className="eyebrow">{t.yourSchedule}</p>
                  <h2>{t.stayOnCourse}</h2>
                </div>
                <CalendarDays size={20} />
              </div>
              <p className="muted">{t.scheduleHelp}</p>
              <label className="date-label">
                {t.startDate}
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
                {saving ? t.saving : t.saveDate}
              </button>
              {message && (
                <p role="alert" className="form-message">
                  {message}
                </p>
              )}
              <div className="tracking-actions" aria-label={t.trackingControls}>
                {tracking.tracking_status === "active" ? (
                  <>
                    <button
                      className="button secondary"
                      disabled={trackingBusy || loadError}
                      onClick={() => changeTracking("paused")}
                    >
                      <PauseCircle size={17} /> {t.pauseTracking}
                    </button>
                    <button
                      className="button secondary"
                      disabled={trackingBusy || loadError}
                      onClick={() => changeTracking("stopped")}
                    >
                      <Square size={17} /> {t.stopTracking}
                    </button>
                  </>
                ) : (
                  <button
                    className="button primary"
                    disabled={trackingBusy || loadError}
                    onClick={() => changeTracking("active")}
                  >
                    <PlayCircle size={17} /> {t.resumeTracking}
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
                    {t.trackingIs}{" "}
                    {tracking.tracking_status === "paused"
                      ? t.statusPaused
                      : t.statusStopped}
                    . {t.frozen}
                  </span>
                </div>
              ) : due > 0 ? (
                <div className="reminder">
                  <Clock3 size={18} />
                  <span>
                    {due} {due === 1 ? t.plannedSession : t.plannedSessions}
                  </span>
                </div>
              ) : (
                <div className="reminder calm">
                  <CheckCircle2 size={18} />
                  <span>{t.upToDate}</span>
                </div>
              )}
            </div>
            <div className="insight-card suggestion-card">
              <div className="section-title">
                <div>
                  <p className="eyebrow">{t.suggested}</p>
                  <h2>{t.purposeful}</h2>
                </div>
                <Target size={20} />
              </div>
              <p className="muted">
                {(next &&
                  (language === "en"
                    ? next.week.study_en
                    : next.week.question)) ||
                  t.reviewWork}
              </p>
              <div className="suggestion-foot">
                <span>
                  {t.fromWeek} {String(currentWeek).padStart(2, "0")}
                </span>
                <a href={`/week/${currentWeek}`}>
                  {t.openWeek} <ChevronRight size={16} />
                </a>
              </div>
            </div>
          </section>
          <section className="curriculum-section" id="curriculum">
            <div className="section-title curriculum-title">
              <div>
                <p className="eyebrow">{t.roadmap}</p>
                <h2>{t.explore}</h2>
                <p>{t.roadmapHelp}</p>
              </div>
            </div>
            <div className="filters">
              <div className="search-field">
                <Search size={18} />
                <input
                  aria-label={t.searchWeeks}
                  placeholder={t.searchTopics}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="phase-filter">
                <label htmlFor="phase">{t.phase}</label>
                <select
                  id="phase"
                  value={phase}
                  onChange={(e) => setPhase(e.target.value)}
                >
                  <option value="all">{t.allPhases}</option>
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {t.phase} {n}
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
                      <span>
                        {t.week.toUpperCase()}{" "}
                        {String(w.number).padStart(2, "0")}
                      </span>
                      {done === 7 ? (
                        <span className="status complete">{t.complete}</span>
                      ) : isCurrent ? (
                        <span className="status active">{t.inProgress}</span>
                      ) : (
                        <span className="status">
                          {done}/7 {t.days}
                        </span>
                      )}
                    </div>
                    <h3>{contentText(w, "title", language)}</h3>
                    <p>{contentText(w, "project", language)}</p>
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
              <p className="empty-state">{t.noWeeks}</p>
            )}
          </section>
          <footer className="footer">
            NEURAFLOW STUDIO <span>·</span> {t.footer}
          </footer>
        </div>
      </main>
    </div>
  );
}
