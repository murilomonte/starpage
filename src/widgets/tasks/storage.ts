import { z } from "zod";
import { readCachedText, writeCachedText } from "../../config/cache.ts";
import { TASK_MAX_LENGTH, type Task } from "./list.ts";

/** Name of the task list in localStorage. */
export const TASKS_STORAGE_NAME = "tasks";

/** Version of the stored format. Raise it when the format changes. */
export const TASKS_STORAGE_VERSION = 1;

type Storage = Parameters<typeof writeCachedText>[2];

const storedTasksSchema = z.object({
  version: z.literal(TASKS_STORAGE_VERSION),
  tasks: z.array(
    z.object({
      id: z.string().min(1),
      text: z.string().trim().min(1).max(TASK_MAX_LENGTH),
      done: z.boolean(),
    }),
  ),
});

/**
 * Reads a stored task list. Invalid JSON, an unknown version or a list that
 * does not match the format give an empty list.
 */
export function parseStoredTasks(text: string | undefined): Task[] {
  if (text === undefined) return [];
  try {
    const result = storedTasksSchema.safeParse(JSON.parse(text));
    return result.success ? result.data.tasks : [];
  } catch {
    return [];
  }
}

/** The task list saved in this browser. */
export function readTasks(storage?: Storage): Task[] {
  return parseStoredTasks(readCachedText(TASKS_STORAGE_NAME, storage));
}

/** Saves the task list in this browser. Fails silently when storage is unavailable or full. */
export function writeTasks(tasks: readonly Task[], storage?: Storage): void {
  const stored = { version: TASKS_STORAGE_VERSION, tasks };
  writeCachedText(TASKS_STORAGE_NAME, JSON.stringify(stored), storage);
}
