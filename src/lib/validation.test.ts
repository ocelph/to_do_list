import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { validateTask } from "./validation";

const input = { title: "Buy milk", status: "TODO" };

describe("validateTask", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 2, 7, 30));
  });

  afterEach(() => vi.useRealTimers());

  it.each(["", "   "])("requires a title for %j", (title) => {
    expect(validateTask({ ...input, title })).toEqual({
      isValid: false,
      errors: { title: "Title is required" },
    });
  });

  it("accepts a title of 120 trimmed characters and leaves it untouched", () => {
    const title = ` ${"a".repeat(120)} `;
    const paddedInput = Object.freeze({ ...input, title });
    expect(validateTask(paddedInput)).toEqual({ isValid: true, errors: {} });
    expect(paddedInput.title).toBe(title);
  });

  it("rejects a title of 121 trimmed characters", () => {
    expect(validateTask({ ...input, title: ` ${"a".repeat(121)} ` }).errors.title)
      .toBe("Title must be 120 characters or fewer");
  });

  it.each([undefined, null, "", " ".repeat(1000)])("accepts an optional description within the limit", (description) => {
    expect(validateTask({ ...input, description }).isValid).toBe(true);
  });

  it("counts spaces in a description of 1,001 characters", () => {
    expect(validateTask({ ...input, description: " ".repeat(1001) }).errors.description)
      .toBe("Description must be 1,000 characters or fewer");
  });

  it.each(["TODO", "IN_PROGRESS", "COMPLETED"])("accepts status %s", (status) => {
    expect(validateTask({ ...input, status }).isValid).toBe(true);
  });

  it("rejects an invalid status", () => {
    expect(validateTask({ ...input, status: "DONE" }).errors.status).toBe("Invalid status");
  });

  it.each(["2026-12-02", "2026-12-03"])("accepts due date %s", (dueDate) => {
    expect(validateTask({ ...input, dueDate }).isValid).toBe(true);
  });

  it("rejects a past date on create and when changed on edit", () => {
    const pastInput = { ...input, dueDate: "2026-12-01" };
    const expected = { isValid: false, errors: { dueDate: "Due date can't be in the past" } };
    expect(validateTask(pastInput)).toEqual(expected);
    expect(validateTask(pastInput, { dueDate: "2026-11-30" })).toEqual(expected);
  });

  it("keeps an unchanged past date when editing the title", () => {
    const dueDate = "2026-12-01";
    expect(validateTask({ ...input, title: "Buy oat milk", dueDate }, { dueDate }).isValid)
      .toBe(true);
  });

  it.each(["", null, undefined])("accepts clearing a saved due date with %j", (dueDate) => {
    expect(validateTask({ ...input, dueDate }, { dueDate: "2026-12-01" }).isValid).toBe(true);
  });

  it("returns errors for all invalid fields together", () => {
    expect(validateTask({ title: "", description: "a".repeat(1001), status: "", dueDate: "2026-12-01" }))
      .toEqual({
        isValid: false,
        errors: {
          title: "Title is required",
          description: "Description must be 1,000 characters or fewer",
          status: "Invalid status",
          dueDate: "Due date can't be in the past",
        },
      });
  });
});
