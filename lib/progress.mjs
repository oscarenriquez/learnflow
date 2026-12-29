export function completedCount(progress) {
  return progress.filter((row) => row.completed).length;
}

export function weekCount(progress, number) {
  return progress.filter((row) => row.week_number === number && row.completed)
    .length;
}

export function dueCount(progress, startDate, today = new Date()) {
  if (!startDate) return 0;
  const start = Date.parse(`${startDate}T00:00:00Z`);
  if (!Number.isFinite(start)) return 0;
  const scheduled = Math.max(
    0,
    Math.min(
      546,
      Math.floor(
        (Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) -
          start) /
          86400000,
      ) + 1,
    ),
  );
  const completedScheduled = progress.filter(
    (row) =>
      row.completed && (row.week_number - 1) * 7 + row.day_number <= scheduled,
  ).length;
  return Math.max(0, scheduled - completedScheduled);
}
