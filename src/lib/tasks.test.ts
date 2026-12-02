import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  STATUS_LABELS,
  completedAtFor,
  groupTasks,
  isOverdue,
  searchTasks,
  sortCompleted,
  sortUpcoming,
  statusForCompleteToggle,
  toFormValues,
  toTaskPayload,
} from "./tasks";

describe("toFormValues", () => {
  it("starts a new task with empty fields and To Do status", () => {
    expect(toFormValues()).toEqual({
      title: "",
      description: "",
      status: "TODO",
      dueDate: "",
    });
  });

  it("preserves an existing task's editable values", () => {
    const task = {
      title: "Buy milk",
      description: "First line\nSecond line",
      status: "IN_PROGRESS",
      dueDate: "2026-12-01",
      createdAt: "2026-11-30T12:00:00Z",
    } as const;

    expect(toFormValues(task)).toEqual({
      title: task.title,
      description: task.description,
      status: task.status,
      dueDate: task.dueDate,
    });
  });

  it.each([null, undefined])("converts optional fields with value %j to empty strings", (value) => {
    const task = { title: "Buy milk", status: "COMPLETED", description: value, dueDate: value } as const;
    expect(toFormValues(task)).toEqual({
      title: task.title,
      description: "",
      status: task.status,
      dueDate: "",
    });
  });
});

it("maps each task status to its display label", () => {
  expect(STATUS_LABELS).toEqual({
    TODO: "To Do",
    IN_PROGRESS: "In Progress",
    COMPLETED: "Completed",
  });
});

describe("groupTasks", () => {
  it("keeps To Do and In Progress in Upcoming and Completed separate", () => {
    const todo = { status: "TODO", id: "a" } as const;
    const inProgress = { status: "IN_PROGRESS", id: "b" } as const;
    const completed = { status: "COMPLETED", id: "c" } as const;
    expect(groupTasks([todo, completed, inProgress])).toEqual({
      upcoming: [todo, inProgress],
      completed: [completed],
    });
  });
});

describe("isOverdue", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 2, 7, 30));
  });

  afterEach(() => vi.useRealTimers());

  it.each(["TODO", "IN_PROGRESS"] as const)("marks yesterday overdue for %s", (status) => {
    expect(isOverdue({ status, dueDate: "2026-12-01" })).toBe(true);
  });

  it.each(["2026-12-02", "2026-12-03", "", null, undefined])(
    "does not mark due date %j overdue",
    (dueDate) => expect(isOverdue({ status: "TODO", dueDate })).toBe(false),
  );

  it("does not mark completed tasks overdue", () => {
    expect(isOverdue({ status: "COMPLETED", dueDate: "2026-12-01" })).toBe(false);
  });
});

describe("sortUpcoming", () => {
  it("sorts by due date, puts undated tasks last, and breaks ties by parsed creation time", () => {
    const older = { dueDate: "2026-12-03", createdAt: "2026-12-01T12:00:00Z" };
    const newer = { dueDate: "2026-12-03", createdAt: "2026-12-01T12:00:00.100Z" };
    const earliest = { dueDate: "2026-12-02", createdAt: newer.createdAt };
    const undated = { dueDate: null, createdAt: older.createdAt };
    const input = Object.freeze([undated, newer, earliest, older]);

    const result = sortUpcoming(input);
    expect(result).toEqual([earliest, older, newer, undated]);
    expect(result).not.toBe(input);
    expect(input).toEqual([undated, newer, earliest, older]);
  });
});

describe("sortCompleted", () => {
  it("sorts parsed timestamps newest first, preserves ties, and puts missing timestamps last", () => {
    const older = { id: "a", completedAt: "2026-12-01T12:00:00Z" };
    const newer = { id: "b", completedAt: "2026-12-01T12:00:00.100Z" };
    const sameTime = { id: "c", completedAt: "2026-12-01T12:00:00.000Z" };
    const missing = { id: "d", completedAt: null };
    const input = Object.freeze([missing, sameTime, older, newer]);

    const result = sortCompleted(input);
    expect(result).toEqual([newer, sameTime, older, missing]);
    expect(result).not.toBe(input);
    expect(input).toEqual([missing, sameTime, older, newer]);
  });
});

describe("statusForCompleteToggle", () => {
  it("marks a task Completed when checked", () => {
    expect(statusForCompleteToggle(true)).toBe("COMPLETED");
  });

  it("returns a task to To Do when unchecked", () => {
    expect(statusForCompleteToggle(false)).toBe("TODO");
  });
});

describe("completedAtFor", () => {
  afterEach(() => vi.useRealTimers());

  const completed = { status: "COMPLETED", completedAt: "2026-12-01T12:00:00Z" } as const;

  it("stamps the current instant when a task is created completed", () => {
    const now = new Date(2026, 11, 2, 7, 30);
    vi.useFakeTimers();
    vi.setSystemTime(now);
    expect(completedAtFor("COMPLETED")).toBe(now.toISOString());
  });

  it("stamps an existing task when its status becomes completed", () => {
    const now = new Date(2026, 11, 2, 7, 30);
    expect(completedAtFor("COMPLETED", { status: "IN_PROGRESS" }, now)).toBe(now.toISOString());
  });

  it("preserves the timestamp when a completed task stays completed", () => {
    expect(completedAtFor("COMPLETED", completed)).toBe(completed.completedAt);
  });

  it.each([null, undefined])("backfills a completed task with timestamp %j", (completedAt) => {
    const now = new Date("2026-12-02T07:30:00Z");
    vi.useFakeTimers();
    vi.setSystemTime(now);
    expect(completedAtFor("COMPLETED", { status: "COMPLETED", completedAt }))
      .toBe(now.toISOString());
  });

  it.each(["TODO", "IN_PROGRESS"] as const)("clears completion when saving as %s", (status) => {
    expect(completedAtFor(status, completed)).toBeNull();
    expect(completedAtFor(status)).toBeNull();
  });
});

describe("searchTasks", () => {
  const titleMatch = { title: "Buy Milk", description: null };
  const descriptionMatch = { title: "Groceries", description: "Oat milk" };
  const unrelated = { title: "Read a book" };
  const tasks = Object.freeze([titleMatch, unrelated, descriptionMatch]);

  it("matches either field case-insensitively and trims the query", () => {
    expect(searchTasks(tasks, "  MiLK  ")).toEqual([titleMatch, descriptionMatch]);
    expect(tasks).toEqual([titleMatch, unrelated, descriptionMatch]);
  });

  it("returns an empty array when nothing matches", () => {
    expect(searchTasks(tasks, "coffee")).toEqual([]);
  });

  it.each(["", "  "])("returns a new array with all tasks for query %j", (query) => {
    const result = searchTasks(tasks, query);
    expect(result).toEqual(tasks);
    expect(result).not.toBe(tasks);
  });
});

describe("toTaskPayload", () => {
  const input = { title: "  Buy milk  ", status: "TODO" } as const;
  const now = new Date("2026-12-02T07:30:00Z");
  const completed = {
    title: "Buy milk",
    description: "  Oat milk  ",
    status: "COMPLETED",
    dueDate: "2026-12-03",
    completedAt: "2026-12-01T12:00:00Z",
  } as const;

  it("trims the title and clears empty optional fields", () => {
    expect(toTaskPayload({ ...input, description: "", dueDate: "" })).toEqual({
      title: "Buy milk",
      description: null,
      status: "TODO",
      dueDate: null,
      completedAt: null,
    });
  });

  it("stamps a task created as completed", () => {
    expect(toTaskPayload({ ...input, status: "COMPLETED" }, undefined, now).completedAt)
      .toBe(now.toISOString());
  });

  it("stamps a task moving from To Do to Completed", () => {
    expect(toTaskPayload({ ...input, status: "COMPLETED" }, input, now).completedAt)
      .toBe(now.toISOString());
  });

  it("keeps completedAt and other fields when only a completed task's title changes", () => {
    expect(toTaskPayload({ ...completed, title: "  Buy oat milk  " }, completed, now)).toEqual({
      ...completed,
      title: "Buy oat milk",
    });
  });

  it("clears completedAt when moving a completed task back to To Do", () => {
    expect(toTaskPayload({ ...completed, status: "TODO" }, completed, now).completedAt)
      .toBeNull();
  });
});
