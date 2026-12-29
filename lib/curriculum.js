import { completedCount, weekCount, dueCount } from "./progress.mjs";
export { completedCount, weekCount, dueCount };
import curriculum from "../content/curriculum.json";
export const weeks = curriculum.weeks;
export const resources = curriculum.resources;
export const DAYS = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];
export function getWeek(number) {
  return weeks.find((week) => week.number === Number(number));
}
export function nextLesson(progress) {
  for (const week of weeks)
    for (let index = 0; index < 7; index++) {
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
