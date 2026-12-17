import { describe, expect, it } from "vitest";
import { cacheKey } from "../../config/cache.ts";
import type { Task } from "./list.ts";
import {
  parseStoredTasks,
  readTasks,
  TASKS_STORAGE_NAME,
  TASKS_STORAGE_VERSION,
  writeTasks,
} from "./storage.ts";

function memoryStorage() {
  const items = new Map<string, string>();
  return {
    items,
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  };
}

const tasks: Task[] = [
  { id: "a", text: "Water the plants", done: false },
  { id: "b", text: "Pay the bills", done: true },
];

describe("task storage", () => {
  it("saves and reads the list with its version", () => {
    const storage = memoryStorage();
    writeTasks(tasks, storage);
    expect(readTasks(storage)).toEqual(tasks);
    expect(
      JSON.parse(storage.items.get(cacheKey(TASKS_STORAGE_NAME)) ?? ""),
    ).toEqual({ version: TASKS_STORAGE_VERSION, tasks });
  });

  it("gives an empty list when nothing is saved", () => {
    expect(readTasks(memoryStorage())).toEqual([]);
  });

  it("gives an empty list when storage is unavailable", () => {
    const storage = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };
    expect(() => writeTasks(tasks, storage)).not.toThrow();
    expect(readTasks(storage)).toEqual([]);
  });
});

describe("parseStoredTasks", () => {
  it.each([
    ["invalid JSON", "{tasks"],
    ["a plain array", JSON.stringify(tasks)],
    ["an unknown version", JSON.stringify({ version: 99, tasks })],
    [
      "a task without text",
      JSON.stringify({
        version: TASKS_STORAGE_VERSION,
        tasks: [{ id: "a", text: " ", done: false }],
      }),
    ],
    [
      "a task with a wrong field type",
      JSON.stringify({
        version: TASKS_STORAGE_VERSION,
        tasks: [{ id: "a", text: "Read", done: "no" }],
      }),
    ],
  ])("gives an empty list for %s", (_, text) => {
    expect(parseStoredTasks(text)).toEqual([]);
  });

  it("gives an empty list for undefined", () => {
    expect(parseStoredTasks(undefined)).toEqual([]);
  });
});
