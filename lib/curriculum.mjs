export function getWeek(weeks, number) {
  return weeks.find((week) => week.number === Number(number));
}

export function nextLesson(weeks, progress) {
  for (const week of weeks)
    for (let index = 0; index < week.days.length; index++) {
      if (
        !progress.some(
          (row) =>
            row.week_number === week.number &&
            row.day_number === index + 1 &&
            row.completed,
        )
      ) {
        return { week, day: week.days[index], dayNumber: index + 1 };
      }
    }
  return null;
}

export function assembleCurriculum(
  weekRows,
  lessonRows,
  resourceRows,
  linkRows,
) {
  const resources = new Map(resourceRows.map((row) => [row.code, row]));
  const weeks = weekRows.map((row) => {
    const days = lessonRows
      .filter((lesson) => lesson.week_number === row.number)
      .sort((a, b) => a.day_number - b.day_number)
      .map(({ day, day_number, plan, evidence, evidence_en, steps }) => ({
        day,
        day_en:
          [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday",
          ][day_number - 1] || day,
        plan,
        evidence,
        evidence_en,
        steps,
      }));
    const reading = linkRows
      .filter((link) => link.week_number === row.number)
      .sort((a, b) => a.position - b.position)
      .map((link) => resources.get(link.code));
    if (
      days.length !== 7 ||
      days.some(
        ({ steps }) =>
          !Array.isArray(steps) ||
          steps.length !== 8 ||
          steps.reduce((total, step) => total + step.minutes, 0) !== 180,
      ) ||
      reading.some((item) => !item)
    ) {
      throw new Error(`Incomplete curriculum for week ${row.number}`);
    }
    return {
      number: row.number,
      phase: row.phase,
      phase_title: row.phase_title,
      phase_title_en: row.phase_title_en,
      title: row.title,
      title_en: row.title_en,
      project: row.project,
      project_en: row.project_en,
      question: row.question,
      study: row.study,
      study_en: row.study_en,
      workshop: row.workshop,
      workshop_en: row.workshop_en,
      deliverable: row.deliverable,
      deliverable_en: row.deliverable_en,
      lab: row.lab,
      days,
      references: row.reference_codes,
      reading,
    };
  });
  if (weeks.length !== 78 || lessonRows.length !== 546) {
    throw new Error("Incomplete curriculum");
  }
  return weeks;
}
