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
      .map(({ day, plan, evidence }) => ({ day, plan, evidence }));
    const reading = linkRows
      .filter((link) => link.week_number === row.number)
      .sort((a, b) => a.position - b.position)
      .map((link) => resources.get(link.code));
    if (days.length !== 7 || reading.some((item) => !item)) {
      throw new Error(`Incomplete curriculum for week ${row.number}`);
    }
    return {
      number: row.number,
      title: row.title,
      project: row.project,
      question: row.question,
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
