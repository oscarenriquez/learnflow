const test = require("node:test");
const assert = require("node:assert/strict");
const { weeks, resources } = require("../content/curriculum.json");
test("the elite manual yields a complete, actionable track", () => {
  assert.equal(weeks.length, 78);
  assert.deepEqual(
    weeks.map((w) => w.number),
    Array.from({ length: 78 }, (_, i) => i + 1),
  );
  assert.equal(
    weeks.reduce((sum, w) => sum + w.days.length, 0),
    546,
  );
  assert.equal(Object.keys(resources).length, 162);
  for (const week of weeks) {
    assert.ok(week.title && week.title_en && week.question && week.project);
    assert.ok(
      week.project_en &&
        week.study &&
        week.study_en &&
        week.workshop &&
        week.workshop_en &&
        week.deliverable &&
        week.deliverable_en,
    );
    assert.equal(week.phase, Math.ceil(week.number / 13));
    assert.equal(week.days.length, 7);
    assert.ok(
      week.days.every(
        (day) => day.plan && day.evidence && day.evidence_en && day.day_en,
      ),
    );
    assert.ok(
      week.reading.every((item) =>
        ["http:", "https:"].includes(new URL(item.url).protocol),
      ),
    );
    for (const day of week.days) {
      assert.equal(day.steps.length, 8);
      assert.equal(
        day.steps.reduce((sum, step) => sum + step.minutes, 0),
        180,
      );
      assert.deepEqual(
        day.steps
          .filter((step) => step.kind === "break")
          .map((step) => step.minutes),
        [10, 10],
      );
      assert.ok(
        day.steps.every((step) => step.instruction && step.instruction_en),
      );
    }
    if (week.number !== 36) {
      const weeklyInstructions = week.days
        .slice(0, 5)
        .flatMap((day) => day.steps.map((step) => step.instruction))
        .join(" ");
      for (const item of week.study.split(" · "))
        assert.ok(
          weeklyInstructions.includes(item),
          `Missing study item in week ${week.number}: ${item}`,
        );
    }
  }
  assert.equal(weeks[0].title, "Diagnóstico y entorno profesional");
  assert.equal(weeks[35].title, "Mensajería y eventos");
  assert.match(weeks[35].days[0].plan, /Kafka local con Docker Compose/);
  assert.match(weeks[35].days[3].plan, /consumidor idempotente/);
  assert.match(weeks[39].days[6].plan, /inglés técnico/);
  for (const weekNumber of [13, 26, 39, 52, 65, 78]) {
    const sunday = weeks[weekNumber - 1].days[6];
    assert.equal(
      sunday.steps
        .filter((step) => step.kind === "assessment")
        .reduce((sum, step) => sum + step.minutes, 0),
      90,
    );
    assert.equal(
      sunday.steps.find((step) => step.kind === "defense").minutes,
      20,
    );
  }
  assert.equal(resources.SEC20.url, "http://flaws.cloud/");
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
