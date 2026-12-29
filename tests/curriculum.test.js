const test = require("node:test");
const assert = require("node:assert/strict");
const { weeks, resources } = require("../content/curriculum.json");
test("the operational manual yields the complete track", () => {
  assert.equal(weeks.length, 78);
  assert.deepEqual(
    weeks.map((w) => w.number),
    Array.from({ length: 78 }, (_, i) => i + 1),
  );
  assert.equal(
    weeks.reduce((sum, w) => sum + w.days.length, 0),
    546,
  );
  assert.equal(Object.keys(resources).length, 46);
  for (const week of weeks) {
    assert.ok(week.title && week.question && week.project);
    assert.equal(week.days.length, 7);
    assert.ok(week.days.every((day) => day.plan && day.evidence));
    assert.ok(
      week.reading.every((item) => new URL(item.url).protocol === "https:"),
    );
  }
});

test("reminders count unfinished scheduled sessions, even when learners work ahead", async () => {
  const { dueCount } = await import("../lib/progress.mjs");
  const today = new Date("2027-01-02T12:00:00Z");
  const progress = [{ week_number: 1, day_number: 3, completed: true }];
  assert.equal(dueCount(progress, "2027-01-01", today), 2);
  assert.equal(
    dueCount(
      [{ week_number: 1, day_number: 1, completed: true }],
      "2027-01-01",
      today,
    ),
    1,
  );
});
