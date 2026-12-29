"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
}) {
  const params = useSearchParams();
  const initialDay = Number(params.get("day"));
  const [dayIndex, setDayIndex] = useState(
    initialDay >= 1 && initialDay <= 7 ? initialDay - 1 : 0,
  );
  const [progress, setProgress] = useState(initialProgress);
  const [notes, setNotes] = useState(
    initialProgress.find((p) => p.day_number === (initialDay || 1))?.notes ||
      "",
  );
  const [score, setScore] = useState(
    initialProgress.find((p) => p.day_number === (initialDay || 1))?.score ??
      "",
  );
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();
  const dayNumber = dayIndex + 1;
  const row = progress.find((p) => p.day_number === dayNumber);
  const unsaved =
    notes.trim() !== (row?.notes || "") ||
    String(score) !== String(row?.score ?? "") ||
    Boolean(file);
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
    if (
      unsaved &&
      !window.confirm(
        "Discard unsaved notes, assessment, or selected evidence?",
      )
    )
      return;
    setDayIndex(index);
    const found = progress.find((p) => p.day_number === index + 1);
    setNotes(found?.notes || "");
    setScore(found?.score ?? "");
    setFile(null);
    setMessage("");
    router.replace(`/week/${week.number}?day=${index + 1}`, { scroll: false });
  }
  async function save(status) {
    if (busy || loadError || trackingStatus !== "active") return;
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
        setMessage("Evidence must be PDF, PNG, JPG, or TXT and at most 10 MB.");
        setBusy(false);
        return;
      }
      evidencePath = `${userId}/${week.number}/${dayNumber}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80)}`;
      const { error: uploadError } = await supabase.storage
        .from("evidence")
        .upload(evidencePath, file, { upsert: false });
      if (uploadError) {
        setMessage("Evidence upload failed. Please retry.");
        setBusy(false);
        return;
      }
    }
    const payload = {
      user_id: userId,
      week_number: week.number,
      day_number: dayNumber,
      completed: status === "completed",
      status,
      score: score === "" ? null : Number(score),
      notes: notes.trim().slice(0, 5000),
      evidence_path: evidencePath,
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabase
      .from("lesson_progress")
      .upsert(payload, { onConflict: "user_id,week_number,day_number" })
      .select()
      .single();
    setBusy(false);
    if (error) {
      if (file && evidencePath)
        await supabase.storage.from("evidence").remove([evidencePath]);
      setMessage("Could not save progress. Please retry.");
      return;
    }
    setProgress((previous) => [
      ...previous.filter((p) => p.day_number !== dayNumber),
      data,
    ]);
    if (file && row?.evidence_path && row.evidence_path !== evidencePath)
      await supabase.storage.from("evidence").remove([row.evidence_path]);
    setFile(null);
    setMessage(
      status === "completed"
        ? "Session completed and saved."
        : `Lesson ${status.replace("_", " ")} and notes saved.`,
    );
    router.refresh();
  }
  async function openEvidence() {
    if (!row?.evidence_path) return;
    const opened = window.open("", "_blank");
    if (!opened) {
      setMessage("Allow pop-ups to view saved evidence.");
      return;
    }
    opened.opener = null;
    const { data, error } = await browserClient()
      .storage.from("evidence")
      .createSignedUrl(row.evidence_path, 60);
    if (error || !data?.signedUrl) {
      opened.close();
      setMessage("Could not open evidence.");
      return;
    }
    opened.location.replace(data.signedUrl);
  }
  const done = progress.filter((p) => p.completed).length;
  return (
    <div className="lesson-shell">
      <aside className="lesson-side">
        <a href="/dashboard" className="side-brand">
          <span className="brand-icon">N</span>
          <span>
            NEURAFLOW <b>LEARN</b>
          </span>
        </a>
        <a className="back-link" href="/dashboard">
          <ArrowLeft size={17} /> Back to dashboard
        </a>
        <p className="side-label">
          WEEK {String(week.number).padStart(2, "0")} · 7 SESSIONS
        </p>
        <h2>{week.title}</h2>
        <div className="week-progress-label">
          <span>Week progress</span>
          <strong>{done}/7</strong>
        </div>
        <div className="progress-track">
          <span style={{ width: `${(done / 7) * 100}%` }} />
        </div>
        <nav className="day-nav" aria-label="Week sessions">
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
              <span>{day.day}</span>
              <ChevronRight size={16} />
            </button>
          ))}
        </nav>
        <div className="lesson-side-bottom">
          3 hours reserved per session, including 20 minutes of breaks. Adjust
          effort when needed.
        </div>
      </aside>
      <main className="lesson-main">
        <header className="lesson-top">
          <span>
            LEARNING TRACK <ChevronRight size={14} /> WEEK{" "}
            {String(week.number).padStart(2, "0")} <ChevronRight size={14} />{" "}
            {week.days[dayIndex].day.toUpperCase()}
          </span>
          <a href="/dashboard">Overview</a>
        </header>
        <div className="lesson-content">
          {loadError && (
            <div className="alert" role="alert">
              Could not load progress. Please refresh.
            </div>
          )}
          {trackingStatus !== "active" && (
            <div className="alert" role="status">
              Tracking is {trackingStatus}. Your notes and progress are safe.{" "}
              <a href="/dashboard#schedule">Resume tracking</a> to continue.
            </div>
          )}
          <div className="lesson-hero">
            <p className="eyebrow">
              WEEK {String(week.number).padStart(2, "0")} ·{" "}
              {week.days[dayIndex].day.toUpperCase()}
            </p>
            <h1>{week.title}</h1>
            <p>{week.question}</p>
            <div className="lesson-tags">
              <span>
                <Clock3 size={16} /> 180 min including breaks
              </span>
              <span>
                <Target size={16} /> {week.project}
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
                    <p className="eyebrow">TODAY’S WORK</p>
                    <h2>{week.days[dayIndex].day} plan</h2>
                  </div>
                </div>
                <div className="plan-text">
                  {week.days[dayIndex].plan.split(" · ").map((part, i) => (
                    <div className="plan-row" key={i}>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      <p>{part}</p>
                    </div>
                  ))}
                </div>
              </section>
              <section className="lesson-card">
                <div className="card-heading">
                  <span className="metric-icon violet">
                    <Target size={20} />
                  </span>
                  <div>
                    <p className="eyebrow">EVIDENCE</p>
                    <h2>Show what you learned</h2>
                  </div>
                </div>
                <p className="muted">
                  Lesson status:{" "}
                  <strong>
                    {row?.status?.replace("_", " ") || "Not started"}
                  </strong>
                </p>
                <p className="muted">
                  Expected artifact:{" "}
                  <strong>{week.days[dayIndex].evidence}</strong>
                </p>
                <label className="form-label">
                  Reflection and evidence notes
                  <textarea
                    maxLength={5000}
                    rows={5}
                    disabled={trackingStatus !== "active" || loadError}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="What worked, what failed, and what will you try next?"
                  />
                </label>
                <div className="form-row">
                  <label className="form-label">
                    Self-assessment (0–4)
                    <select
                      value={score}
                      disabled={trackingStatus !== "active" || loadError}
                      onChange={(e) => setScore(e.target.value)}
                    >
                      <option value="">Not rated</option>
                      {[0, 1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>
                          {n} —{" "}
                          {
                            [
                              "Absent",
                              "Incomplete",
                              "With support",
                              "Independent",
                              "Transferred",
                            ][n]
                          }
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="upload-label">
                    <FileUp size={18} />
                    {file ? file.name : "Attach evidence"}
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
                    View saved evidence <ExternalLink size={15} />
                  </button>
                )}
                <div className="save-row">
                  <button
                    className="button secondary"
                    disabled={busy || loadError || trackingStatus !== "active"}
                    onClick={() => save(row?.status || "in_progress")}
                  >
                    <Save size={17} /> Save notes
                  </button>
                  <button
                    className="button primary"
                    disabled={busy || loadError || trackingStatus !== "active"}
                    onClick={() => save("completed")}
                  >
                    <CheckCircle2 size={17} />{" "}
                    {row?.completed
                      ? "Update completed session"
                      : "Mark session complete"}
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
                          <PlayCircle size={17} /> Resume lesson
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
                            <PauseCircle size={17} /> Pause lesson
                          </button>
                          <button
                            className="button secondary"
                            disabled={
                              busy || loadError || trackingStatus !== "active"
                            }
                            onClick={() => save("stopped")}
                          >
                            <Square size={17} /> Stop lesson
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
                  <ChevronLeft size={18} /> Previous day
                </button>
                <button
                  disabled={dayIndex === 6 || busy}
                  onClick={() => selectDay(dayIndex + 1)}
                >
                  Next day <ChevronRight size={18} />
                </button>
              </div>
            </div>
            <aside className="lesson-resources">
              <section className="lesson-card">
                <p className="eyebrow">CURATED READING</p>
                <h2>Resources for this week</h2>
                <p className="muted">
                  Open a reference while you work through the lesson.
                </p>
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
                <p className="eyebrow">TRANSFER CHALLENGE</p>
                <h2>Go beyond the example</h2>
                {week.lab.slice(0, 3).map((item, index) => (
                  <p key={index}>{item}</p>
                ))}
              </section>
              <div className="week-links">
                {week.number > 1 && (
                  <a href={`/week/${week.number - 1}`}>
                    <ChevronLeft size={16} /> Week {week.number - 1}
                  </a>
                )}
                {week.number < 78 && (
                  <a href={`/week/${week.number + 1}`}>
                    Week {week.number + 1} <ChevronRight size={16} />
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
