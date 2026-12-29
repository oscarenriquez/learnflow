"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  FileUp,
  Save,
  PauseCircle,
  PlayCircle,
  Square,
  Target,
} from "lucide-react";
import { browserClient } from "../lib/supabase-browser";
import {
  LanguageToggle,
  useLanguage,
  dayName,
  contentText,
  stepKinds,
} from "../lib/i18n";
const isSafeUrl = (value) => {
  try {
    return ["https:", "http:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};
export default function WeekView({
  week,
  userId,
  initialProgress,
  trackingStatus,
  loadError,
  initialLanguage,
}) {
  const { language, changeLanguage, t } = useLanguage(initialLanguage);
  const params = useSearchParams();
  const initialDay = Number(params.get("day"));
  const selectedDay = initialDay >= 1 && initialDay <= 7 ? initialDay : 1;
  const [dayIndex, setDayIndex] = useState(selectedDay - 1);
  const [progress, setProgress] = useState(initialProgress);
  const [notes, setNotes] = useState(
    initialProgress.find((p) => p.day_number === selectedDay)?.notes || "",
  );
  const [score, setScore] = useState(
    initialProgress.find((p) => p.day_number === selectedDay)?.score ?? "",
  );
  const [completedSteps, setCompletedSteps] = useState(
    initialProgress.find((p) => p.day_number === selectedDay)
      ?.completed_steps || [],
  );
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();
  const dayNumber = dayIndex + 1;
  const day = week.days[dayIndex];
  const steps = Array.isArray(day.steps) ? day.steps : [];
  const row = progress.find((p) => p.day_number === dayNumber);
  const unsaved =
    notes.trim() !== (row?.notes || "") ||
    String(score) !== String(row?.score ?? "") ||
    Boolean(file) ||
    completedSteps.join(",") !== (row?.completed_steps || []).join(",");
  useEffect(() => {
    if (!unsaved) return;
    const warnBeforeLeaving = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [unsaved]);
  function selectDay(index) {
    if (busy || index === dayIndex) return;
    if (unsaved && !window.confirm(t.discard)) return;
    setDayIndex(index);
    const found = progress.find((p) => p.day_number === index + 1);
    setNotes(found?.notes || "");
    setScore(found?.score ?? "");
    setCompletedSteps(found?.completed_steps || []);
    setFile(null);
    setMessage("");
    router.replace(`/week/${week.number}?day=${index + 1}`, { scroll: false });
  }
  async function save(status) {
    if (busy || loadError || trackingStatus !== "active") return;
    if (
      status === "completed" &&
      (steps.length === 0 ||
        steps.some((_, index) => !completedSteps.includes(index + 1)))
    ) {
      setMessage(t.finishSteps);
      return;
    }
    setBusy(true);
    setMessage("");
    const supabase = browserClient();
    let evidencePath = row?.evidence_path || null;
    if (file) {
      if (
        file.size > 10 * 1024 * 1024 ||
        !["application/pdf", "image/png", "image/jpeg", "text/plain"].includes(
          file.type,
        )
      ) {
        setMessage(t.evidenceType);
        setBusy(false);
        return;
      }
      evidencePath = `${userId}/${week.number}/${dayNumber}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80)}`;
      const { error: uploadError } = await supabase.storage
        .from("evidence")
        .upload(evidencePath, file, { upsert: false });
      if (uploadError) {
        setMessage(t.uploadFailed);
        setBusy(false);
        return;
      }
    }
    const payload = {
      user_id: userId,
      curriculum_version: 2,
      week_number: week.number,
      day_number: dayNumber,
      completed: status === "completed",
      status,
      score: score === "" ? null : Number(score),
      notes: notes.trim().slice(0, 5000),
      evidence_path: evidencePath,
      completed_steps: completedSteps
        .filter(
          (index) =>
            Number.isInteger(index) && index >= 1 && index <= steps.length,
        )
        .sort((a, b) => a - b),
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabase
      .from("lesson_progress")
      .upsert(payload, {
        onConflict: "user_id,curriculum_version,week_number,day_number",
      })
      .select()
      .single();
    setBusy(false);
    if (error) {
      if (file && evidencePath)
        await supabase.storage.from("evidence").remove([evidencePath]);
      setMessage(t.saveFailed);
      return;
    }
    setProgress((previous) => [
      ...previous.filter((p) => p.day_number !== dayNumber),
      data,
    ]);
    if (file && row?.evidence_path && row.evidence_path !== evidencePath)
      await supabase.storage.from("evidence").remove([row.evidence_path]);
    setFile(null);
    setMessage(status === "completed" ? t.savedComplete : t.savedProgress);
    router.refresh();
  }
  async function openEvidence() {
    if (!row?.evidence_path) return;
    const opened = window.open("", "_blank");
    if (!opened) {
      setMessage(t.popupBlocked);
      return;
    }
    opened.opener = null;
    const { data, error } = await browserClient()
      .storage.from("evidence")
      .createSignedUrl(row.evidence_path, 60);
    if (error || !data?.signedUrl) {
      opened.close();
      setMessage(t.evidenceOpenFailed);
      return;
    }
    opened.location.replace(data.signedUrl);
  }
  const done = progress.filter((p) => p.completed).length;
  return (
    <div className="lesson-shell">
      <aside className="lesson-side">
        <a href="/dashboard" className="side-brand">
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
        </a>
        <a className="back-link" href="/dashboard">
          <ArrowLeft size={17} /> {t.backDashboard}
        </a>
        <p className="side-label">
          {t.week.toUpperCase()} {String(week.number).padStart(2, "0")} ·{" "}
          {t.weekSessions}
        </p>
        <h2>{contentText(week, "title", language)}</h2>
        <div className="week-progress-label">
          <span>{t.weekProgress}</span>
          <strong>{done}/7</strong>
        </div>
        <div className="progress-track">
          <span style={{ width: `${(done / 7) * 100}%` }} />
        </div>
        <nav className="day-nav" aria-label={t.weekSessions}>
          {week.days.map((day, index) => (
            <button
              key={day.day}
              disabled={busy}
              className={`${dayIndex === index ? "selected" : ""} ${progress.some((p) => p.day_number === index + 1 && p.completed) ? "finished" : ""}`}
              onClick={() => selectDay(index)}
            >
              <span className="day-num">
                {progress.some(
                  (p) => p.day_number === index + 1 && p.completed,
                ) ? (
                  <CheckCircle2 size={17} />
                ) : (
                  String(index + 1).padStart(2, "0")
                )}
              </span>
              <span>
                {language === "en"
                  ? day.day_en || dayName(day.day, language)
                  : day.day}
              </span>
              <ChevronRight size={16} />
            </button>
          ))}
        </nav>
        <div className="lesson-side-bottom">{t.sideHelp}</div>
      </aside>
      <main className="lesson-main">
        <header className="lesson-top">
          <span>
            {t.learningTrack} <ChevronRight size={14} /> {t.week.toUpperCase()}{" "}
            {String(week.number).padStart(2, "0")} <ChevronRight size={14} />{" "}
            {dayName(day.day, language).toUpperCase()}
          </span>
          <div className="lesson-top-actions">
            <LanguageToggle language={language} onChange={changeLanguage} />
            <a href="/dashboard">{t.overview}</a>
          </div>
        </header>
        <div className="lesson-content">
          {loadError && (
            <div className="alert" role="alert">
              {t.loadError}
            </div>
          )}
          {trackingStatus !== "active" && (
            <div className="alert" role="status">
              {t.trackingIs}{" "}
              {trackingStatus === "paused" ? t.statusPaused : t.statusStopped}.{" "}
              {t.trackingSafe}{" "}
              <a href="/dashboard#schedule">{t.resumeTracking}</a>{" "}
              {t.resumeToContinue}
            </div>
          )}
          <div className="lesson-hero">
            <p className="eyebrow">
              {t.week.toUpperCase()} {String(week.number).padStart(2, "0")} ·{" "}
              {dayName(day.day, language).toUpperCase()}
            </p>
            <h1>{contentText(week, "title", language)}</h1>
            <p>
              {language === "en"
                ? week.study_en || week.question
                : week.question}
            </p>
            <div className="lesson-tags">
              <span>
                <Clock3 size={16} /> {t.minutesWithBreaks}
              </span>
              <span>
                <Target size={16} /> {contentText(week, "project", language)}
              </span>
            </div>
          </div>
          <div className="lesson-columns">
            <div className="lesson-primary">
              <section className="lesson-card">
                <div className="card-heading">
                  <span className="metric-icon blue">
                    <BookOpen size={20} />
                  </span>
                  <div>
                    <p className="eyebrow">{t.todayWork}</p>
                    <h2>
                      {dayName(day.day, language)} {t.dailyPlan}
                    </h2>
                  </div>
                </div>
                <p className="muted">
                  {completedSteps.length}/{steps.length} {t.stepProgress}.{" "}
                  {t.workTip}
                </p>
                <div className="progress-track">
                  <span
                    style={{
                      width: `${steps.length ? (completedSteps.length / steps.length) * 100 : 0}%`,
                    }}
                  />
                </div>
                <div className="plan-text">
                  {steps.map((step, index) => (
                    <label
                      className={`plan-row step-row ${completedSteps.includes(index + 1) ? "step-done" : ""}`}
                      key={index}
                    >
                      <input
                        type="checkbox"
                        checked={completedSteps.includes(index + 1)}
                        disabled={
                          trackingStatus !== "active" || loadError || busy
                        }
                        onChange={(event) =>
                          setCompletedSteps((previous) =>
                            event.target.checked
                              ? [...previous, index + 1].sort((a, b) => a - b)
                              : previous.filter((item) => item !== index + 1),
                          )
                        }
                      />
                      <span className="step-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="step-copy">
                        <strong>
                          {stepKinds[language][step.kind] || step.kind} ·{" "}
                          {step.minutes} {t.stepMinutes}
                        </strong>
                        <p>
                          {language === "en"
                            ? step.instruction_en || step.instruction
                            : step.instruction}
                        </p>
                      </div>
                    </label>
                  ))}
                  {steps.length === 0 && (
                    <p role="alert" className="alert">
                      {t.curriculumMigration}
                    </p>
                  )}
                </div>
                {language === "en" && (
                  <p className="muted">{t.sourceLanguage}</p>
                )}
              </section>
              <section className="lesson-card">
                <div className="card-heading">
                  <span className="metric-icon violet">
                    <Target size={20} />
                  </span>
                  <div>
                    <p className="eyebrow">{t.evidence}</p>
                    <h2>{t.showLearning}</h2>
                  </div>
                </div>
                <p className="muted">
                  {t.lessonStatus}:{" "}
                  <strong>
                    {row?.status === "completed"
                      ? t.statusCompleted
                      : row?.status === "paused"
                        ? t.statusPaused
                        : row?.status === "stopped"
                          ? t.statusStopped
                          : row?.status
                            ? t.statusActive
                            : t.notStarted}
                  </strong>
                </p>
                <p className="muted">
                  {t.expectedArtifact}:{" "}
                  <strong>{contentText(day, "evidence", language)}</strong>
                </p>
                <label className="form-label">
                  {t.reflection}
                  <textarea
                    maxLength={5000}
                    rows={5}
                    disabled={trackingStatus !== "active" || loadError}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t.reflectionPlaceholder}
                  />
                </label>
                <div className="form-row">
                  <label className="form-label">
                    {t.selfAssessment}
                    <select
                      value={score}
                      disabled={trackingStatus !== "active" || loadError}
                      onChange={(e) => setScore(e.target.value)}
                    >
                      <option value="">{t.notRated}</option>
                      {[0, 1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>
                          {n} — {t.scoreNames[n]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="upload-label">
                    <FileUp size={18} />
                    {file ? file.name : t.attachEvidence}
                    <input
                      type="file"
                      disabled={trackingStatus !== "active" || loadError}
                      accept=".pdf,.png,.jpg,.jpeg,.txt"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
                {row?.evidence_path && (
                  <button className="text-button" onClick={openEvidence}>
                    {t.viewEvidence} <ExternalLink size={15} />
                  </button>
                )}
                <div className="save-row">
                  <button
                    className="button secondary"
                    disabled={busy || loadError || trackingStatus !== "active"}
                    onClick={() =>
                      save(
                        row?.status === "completed" &&
                          completedSteps.length < steps.length
                          ? "in_progress"
                          : row?.status || "in_progress",
                      )
                    }
                  >
                    <Save size={17} /> {t.saveNotes}
                  </button>
                  <button
                    className="button primary"
                    disabled={busy || loadError || trackingStatus !== "active"}
                    onClick={() => save("completed")}
                  >
                    <CheckCircle2 size={17} />{" "}
                    {row?.completed ? t.updateCompleted : t.markComplete}
                  </button>
                  {!row?.completed && (
                    <>
                      {row?.status === "paused" || row?.status === "stopped" ? (
                        <button
                          className="button secondary"
                          disabled={
                            busy || loadError || trackingStatus !== "active"
                          }
                          onClick={() => save("in_progress")}
                        >
                          <PlayCircle size={17} /> {t.resumeLesson}
                        </button>
                      ) : (
                        <>
                          <button
                            className="button secondary"
                            disabled={
                              busy || loadError || trackingStatus !== "active"
                            }
                            onClick={() => save("paused")}
                          >
                            <PauseCircle size={17} /> {t.pauseLesson}
                          </button>
                          <button
                            className="button secondary"
                            disabled={
                              busy || loadError || trackingStatus !== "active"
                            }
                            onClick={() => save("stopped")}
                          >
                            <Square size={17} /> {t.stopLesson}
                          </button>
                        </>
                      )}
                    </>
                  )}
                </div>
                {message && (
                  <p role="status" className="form-message">
                    {message}
                  </p>
                )}
              </section>
              <div className="lesson-pagination">
                <button
                  disabled={dayIndex === 0 || busy}
                  onClick={() => selectDay(dayIndex - 1)}
                >
                  <ChevronLeft size={18} /> {t.previousDay}
                </button>
                <button
                  disabled={dayIndex === 6 || busy}
                  onClick={() => selectDay(dayIndex + 1)}
                >
                  {t.nextDay} <ChevronRight size={18} />
                </button>
              </div>
            </div>
            <aside className="lesson-resources">
              <section className="lesson-card">
                <p className="eyebrow">{t.curatedReading}</p>
                <h2>{t.resourcesWeek}</h2>
                <p className="muted">{t.resourcesHelp}</p>
                <div className="resource-list">
                  {week.reading
                    .filter((item) => isSafeUrl(item.url))
                    .map((item) => (
                      <a
                        key={item.code}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span className="resource-code">{item.code}</span>
                        <span>{item.title}</span>
                        <ExternalLink size={15} />
                      </a>
                    ))}
                </div>
              </section>
              <section className="lesson-card transfer-card">
                <p className="eyebrow">{t.transferChallenge}</p>
                <h2>{t.beyondExample}</h2>
                <p>{contentText(week, "workshop", language)}</p>
                <p>
                  <strong>{t.expectedArtifact}:</strong>{" "}
                  {contentText(week, "deliverable", language)}
                </p>
              </section>
              <div className="week-links">
                {week.number > 1 && (
                  <a href={`/week/${week.number - 1}`}>
                    <ChevronLeft size={16} /> {t.week} {week.number - 1}
                  </a>
                )}
                {week.number < 78 && (
                  <a href={`/week/${week.number + 1}`}>
                    {t.week} {week.number + 1} <ChevronRight size={16} />
                  </a>
                )}
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
