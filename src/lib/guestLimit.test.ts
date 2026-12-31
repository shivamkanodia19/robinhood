import { expect, it } from "vitest";
import { takeGuestRun } from "./guestLimit";

it("gives a visitor five paid runs an hour", () => {
  const start = 1_000_000;
  for (let i = 0; i < 5; i++) expect(takeGuestRun("a", start + i)).toBe(true);
  expect(takeGuestRun("a", start + 10)).toBe(false);
  expect(takeGuestRun("b", start + 10)).toBe(true);
  expect(takeGuestRun("a", start + 3_600_010)).toBe(true);
});

it("stops at forty paid runs an hour across visitors", () => {
  const start = 100_000_000;
  let allowed = 0;
  for (let i = 0; i < 60; i++) if (takeGuestRun(`v${i}`, start)) allowed++;
  expect(allowed).toBe(40);
});
