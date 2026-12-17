import { useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "../../components/Icon.tsx";
import { TASK_MAX_LENGTH } from "./list.ts";
import { useTasks } from "./useTasks.ts";
import "./tasks.css";

/** A to-do list kept only in this browser. */
export function Tasks() {
  const { tasks, add, toggle, remove } = useTasks();
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const addButton = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const close = (returnFocus: boolean) => {
    setAdding(false);
    setDraft("");
    if (returnFocus) addButton.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      add(draft);
      setDraft("");
    } else if (event.key === "Escape") {
      close(true);
    }
  };

  return (
    <section className="tasks surface" aria-labelledby="tasks-title">
      <header className="tasks-header">
        <span className="tasks-badge">
          <Icon name="clipboard-list" size={14} />
        </span>
        <h2 id="tasks-title" className="tasks-title">
          Tasks
        </h2>
        <button
          ref={addButton}
          type="button"
          className="tasks-add"
          onClick={() => (adding ? input.current?.focus() : setAdding(true))}
          aria-label="Add task"
          aria-expanded={adding}
          title="Add task"
        >
          <Icon name="plus" size={16} />
        </button>
      </header>

      {tasks.length > 0 && (
        <ul className="tasks-list">
          {tasks.map((task) => (
            <li key={task.id} className="task">
              <label className="task-label">
                <input
                  type="checkbox"
                  className="task-check"
                  checked={task.done}
                  onChange={() => toggle(task.id)}
                />
                <span className="task-text">{task.text}</span>
              </label>
              <button
                type="button"
                className="task-remove"
                onClick={() => remove(task.id)}
                aria-label={`Remove task: ${task.text}`}
                title="Remove task"
              >
                <Icon name="x" size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {tasks.length === 0 && !adding && <p className="tasks-empty">No tasks</p>}

      {adding && (
        <input
          ref={input}
          className="tasks-input"
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => draft.trim() === "" && close(false)}
          placeholder="New task"
          aria-label="New task"
          maxLength={TASK_MAX_LENGTH}
          autoComplete="off"
          enterKeyHint="done"
          autoFocus
        />
      )}
    </section>
  );
}
