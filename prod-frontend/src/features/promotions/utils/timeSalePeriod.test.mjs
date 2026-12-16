import assert from "node:assert/strict";
import { test } from "node:test";
import { toKoreaIsoInstant, toKoreaUtcInstant } from "../../../utils/koreaTime.ts";

test("TIME_SALE uses one Seoul date at the exact permitted UTC instants", () => {
  const start = toKoreaUtcInstant("2026-10-19", "16:30:00");
  const end = toKoreaUtcInstant("2026-10-19", "17:15:00");
  assert.equal(start, "2026-10-19T07:30:00Z");
  assert.equal(end, "2026-10-19T08:15:00Z");
  assert.equal(new Date(start).toISOString(), "2026-10-19T07:30:00.000Z");
  assert.equal(new Date(end).toISOString(), "2026-10-19T08:15:00.000Z");
  assert.equal(new Date(end).getTime() - new Date(start).getTime(), 2_700_000);
});

test("existing weekly promotion timestamps remain unchanged", () => {
  assert.equal(toKoreaIsoInstant("2026-10-19", "00:00:00"), "2026-10-19T00:00:00.000+09:00");
  assert.equal(toKoreaIsoInstant("", "16:30:00"), "");
});
