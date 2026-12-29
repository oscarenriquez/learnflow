export function completedCount(progress) {
  return progress.filter((row) => row.completed).length;
}

export function weekCount(progress, number) {
  return progress.filter((row) => row.week_number === number && row.completed)
    .length;
}

export function dueCount(
  progress,
  startDate,
  today = new Date(),
  tracking = {},
) {
  if (!startDate) return 0;
  const start = Date.parse(`${startDate}T00:00:00Z`);
  if (!Number.isFinite(start)) return 0;
  const todayUtc = Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate(),
  );
  const frozenOn =
    tracking.tracking_status !== "active" && tracking.tracking_paused_on
      ? Date.parse(`${tracking.tracking_paused_on}T00:00:00Z`)
      : todayUtc;
  const pauseDays = Math.max(0, tracking.paused_days || 0);
  const scheduled = Math.max(
    0,
    Math.min(546, Math.floor((frozenOn - start) / 86400000 - pauseDays) + 1),
  );
  const completedScheduled = progress.filter(
    (row) =>
      row.completed && (row.week_number - 1) * 7 + row.day_number <= scheduled,
  ).length;
  return Math.max(0, scheduled - completedScheduled);
}
