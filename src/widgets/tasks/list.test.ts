import { describe, expect, it } from "vitest";
import {
  addTask,
  newTaskId,
  removeTask,
  TASK_MAX_LENGTH,
  toggleTask,
  type Task,
} from "./list.ts";

const tasks: Task[] = [
  { id: "a", text: "Water the plants", done: false },
  { id: "b", text: "Pay the bills", done: true },
];

describe("addTask", () => {
  it("adds a trimmed task to the end, not done", () => {
    expect(addTask(tasks, "  Buy bread ", "c")).toEqual([
      ...tasks,
      { id: "c", text: "Buy bread", done: false },
    ]);
  });

  it("ignores blank text", () => {
    expect(addTask(tasks, "   ", "c")).toEqual(tasks);
  });

  it("cuts long text", () => {
    const [task] = addTask([], "x".repeat(TASK_MAX_LENGTH + 10), "c");
    expect(task?.text).toHaveLength(TASK_MAX_LENGTH);
  });

  it("does not change the original list", () => {
    addTask(tasks, "Buy bread", "c");
    expect(tasks).toHaveLength(2);
  });

  it("generates an id when none is given", () => {
    const [task] = addTask([], "Buy bread");
    expect(task?.id).not.toBe("");
  });
});

describe("toggleTask", () => {
  it("flips only the matching task", () => {
    expect(toggleTask(tasks, "a")).toEqual([
      { ...tasks[0], done: true },
      tasks[1],
    ]);
    expect(toggleTask(tasks, "b")[1]?.done).toBe(false);
  });

  it("leaves the list unchanged for an unknown id", () => {
    expect(toggleTask(tasks, "z")).toEqual(tasks);
  });
});

describe("removeTask", () => {
  it("removes the matching task", () => {
    expect(removeTask(tasks, "a")).toEqual([tasks[1]]);
  });

  it("leaves the list unchanged for an unknown id", () => {
    expect(removeTask(tasks, "z")).toEqual(tasks);
  });
});

describe("newTaskId", () => {
  it("returns different ids", () => {
    expect(newTaskId()).not.toBe(newTaskId());
  });
});
