import { useCallback, useEffect, useState } from "react";
import { cacheKey } from "../../config/cache.ts";
import { addTask, removeTask, toggleTask, type Task } from "./list.ts";
import {
  parseStoredTasks,
  readTasks,
  TASKS_STORAGE_NAME,
  writeTasks,
} from "./storage.ts";

export interface TasksState {
  tasks: Task[];
  add: (text: string) => void;
  toggle: (id: string) => void;
  remove: (id: string) => void;
}

/**
 * The task list kept in this browser. Every change is saved right away, and
 * changes made in other tabs are picked up.
 */
export function useTasks(): TasksState {
  const [tasks, setTasks] = useState<Task[]>(() => readTasks());

  useEffect(() => {
    const key = cacheKey(TASKS_STORAGE_NAME);
    const onStorage = (event: StorageEvent) => {
      if (event.key === key) {
        setTasks(parseStoredTasks(event.newValue ?? undefined));
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const update = useCallback((change: (tasks: Task[]) => Task[]) => {
    setTasks((current) => {
      const next = change(current);
      writeTasks(next);
      return next;
    });
  }, []);

  const add = useCallback(
    (text: string) => update((current) => addTask(current, text)),
    [update],
  );
  const toggle = useCallback(
    (id: string) => update((current) => toggleTask(current, id)),
    [update],
  );
  const remove = useCallback(
    (id: string) => update((current) => removeTask(current, id)),
    [update],
  );

  return { tasks, add, toggle, remove };
}
