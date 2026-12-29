const test = require("node:test");
const assert = require("node:assert/strict");
const source = require("../content/curriculum.json");

test("database rows reconstruct the complete seeded curriculum", async () => {
  const { assembleCurriculum } = await import("../lib/curriculum.mjs");
  const weeks = assembleCurriculum(
    source.weeks.map(({ days, reading, references, ...week }) => ({
      ...week,
      reference_codes: references,
    })),
    source.weeks.flatMap((week) =>
      week.days.map((day, index) => ({
        week_number: week.number,
        day_number: index + 1,
        ...day,
      })),
    ),
    Object.values(source.resources),
    source.weeks.flatMap((week) =>
      week.reading.map((item, index) => ({
        week_number: week.number,
        code: item.code,
        position: index + 1,
      })),
    ),
  );
  assert.equal(weeks.length, 78);
  assert.equal(weeks[0].days.length, 7);
  assert.equal(weeks[0].days[0].plan, source.weeks[0].days[0].plan);
  assert.equal(
    weeks[0].days[0].evidence_en,
    source.weeks[0].days[0].evidence_en,
  );
  assert.equal(weeks[0].study_en, source.weeks[0].study_en);
  for (const [index, week] of weeks.entries()) {
    assert.deepEqual(
      week.reading,
      source.weeks[index].reading.map((item) => source.resources[item.code]),
    );
    assert.deepEqual(week.references, source.weeks[index].references);
  }
});

test("a paused lesson remains next and a completed lesson advances", async () => {
  const { nextLesson } = await import("../lib/curriculum.mjs");
  const weeks = source.weeks.slice(0, 2);
  const paused = [
    { week_number: 1, day_number: 1, status: "paused", completed: false },
  ];
  assert.equal(nextLesson(weeks, paused).dayNumber, 1);
  paused[0] = { ...paused[0], status: "completed", completed: true };
  assert.equal(nextLesson(weeks, paused).dayNumber, 2);
});

test("tracking pause freezes reminders and resume shifts the schedule", async () => {
  const { dueCount } = await import("../lib/progress.mjs");
  const today = new Date("2027-01-10T12:00:00Z");
  assert.equal(dueCount([], "2027-01-01", today), 10);
  assert.equal(
    dueCount([], "2027-01-01", today, {
      tracking_status: "paused",
      tracking_paused_on: "2027-01-03",
      paused_days: 0,
    }),
    3,
  );
  assert.equal(
    dueCount([], "2027-01-01", today, {
      tracking_status: "active",
      paused_days: 7,
    }),
    3,
  );
  assert.equal(
    dueCount([], "2027-01-01", new Date("2027-01-11T12:00:00Z"), {
      tracking_status: "active",
      paused_days: 7,
    }),
    4,
  );
});
