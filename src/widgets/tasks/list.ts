/** Longest task text, in characters. */
export const TASK_MAX_LENGTH = 200;

export interface Task {
  id: string;
  text: string;
  done: boolean;
}

/** A new unique task id. */
export function newTaskId(): string {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
  );
}

/**
 * Adds a task to the end of the list. The text is trimmed and cut to
 * `TASK_MAX_LENGTH`; blank text leaves the list unchanged.
 */
export function addTask(
  tasks: readonly Task[],
  text: string,
  id: string = newTaskId(),
): Task[] {
  const trimmed = text.trim().slice(0, TASK_MAX_LENGTH);
  if (trimmed === "") return [...tasks];
  return [...tasks, { id, text: trimmed, done: false }];
}

/** Marks a task as done, or as not done when it already is. */
export function toggleTask(tasks: readonly Task[], id: string): Task[] {
  return tasks.map((task) =>
    task.id === id ? { ...task, done: !task.done } : task,
  );
}

/** Removes a task. */
export function removeTask(tasks: readonly Task[], id: string): Task[] {
  return tasks.filter((task) => task.id !== id);
}
