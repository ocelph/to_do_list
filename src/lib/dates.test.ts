import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { formatDueDate, minDueDate, todayLocal } from "./dates";

describe("todayLocal", () => {
  afterEach(() => vi.useRealTimers());

  it("uses the local calendar day and pads the day", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 2, 7, 30));
    expect(todayLocal()).toBe("2026-12-02");
  });

  it("pads a single-digit month", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 2, 7, 30));
    expect(todayLocal()).toBe("2026-01-02");
  });
});

describe("minDueDate", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 2, 7, 30));
  });

  afterEach(() => vi.useRealTimers());

  it.each([undefined, null, "", "2026-12-02", "2026-12-03"])(
    "uses today as the minimum for saved date %j",
    (savedDueDate) => expect(minDueDate(savedDueDate)).toBe("2026-12-02"),
  );

  it("keeps a saved past due date selectable", () => {
    expect(minDueDate("2026-12-01")).toBe("2026-12-01");
  });
});

describe("formatDueDate", () => {
  it("formats a date-only value as day, short month and year", () => {
    expect(formatDueDate("2026-12-03")).toBe("3 Dec 2026");
  });
});
