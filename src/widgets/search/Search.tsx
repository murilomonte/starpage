import {
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Icon } from "../../components/Icon.tsx";
import { slotPosition } from "../../layout/slots.ts";
import type { WidgetProps } from "../types.ts";
import {
  parseSearch,
  searchUrl,
  suggestEngines,
  type SearchEngine,
} from "./query.ts";
import "./search.css";

/**
 * Search bar. Typing `@` suggests the configured engines; picking one makes it
 * the engine for the next search. `@key terms` also searches with that engine.
 */
export function Search({ config, slot, mobile }: WidgetProps) {
  const { engines, placeholder } = config.search;

  const [text, setText] = useState("");
  const [engineKey, setEngineKey] = useState(config.search.default);
  const [highlighted, setHighlighted] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const engine = findEngine(engines, engineKey);
  const isDefault = engine.key === config.search.default;

  const suggestions = dismissed ? null : suggestEngines(text, engines);
  const open = suggestions !== null && suggestions.length > 0;
  const opensUpward = !mobile && slotPosition(slot).row === "bottom";
  const optionId = (index: number) => `${listId}-${index}`;

  function choose(picked: SearchEngine) {
    setEngineKey(picked.key);
    setText("");
    inputRef.current?.focus();
  }

  function handleChange(value: string) {
    setText(value);
    setHighlighted(0);
    setDismissed(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (open) {
      const count = suggestions.length;
      switch (event.key) {
        case "ArrowDown":
          event.preventDefault();
          setHighlighted((index) => (index + 1) % count);
          return;
        case "ArrowUp":
          event.preventDefault();
          setHighlighted((index) => (index - 1 + count) % count);
          return;
        case "Enter":
        case "Tab": {
          const picked = suggestions[highlighted];
          if (picked) {
            event.preventDefault();
            choose(picked);
          }
          return;
        }
        case "Escape":
          setDismissed(true);
          return;
      }
    }

    if (event.key === "Backspace" && text === "" && !isDefault) {
      setEngineKey(config.search.default);
    } else if (event.key === "Escape") {
      setText("");
      setEngineKey(config.search.default);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const search = parseSearch(text, engines, engine);
    if (search.query === "") return;
    window.location.assign(searchUrl(search.engine, search.query));
  }

  return (
    <form
      className="search surface"
      role="search"
      onSubmit={handleSubmit}
      data-opens={opensUpward ? "up" : "down"}
    >
      <Icon name="search" className="search-icon" />
      {!isDefault && <span className="search-engine">{engine.name}</span>}
      <input
        ref={inputRef}
        className="search-input"
        type="text"
        value={text}
        placeholder={placeholder}
        aria-label={`Search with ${engine.name}`}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? optionId(highlighted) : undefined}
        autoComplete="off"
        spellCheck={false}
        autoFocus={!mobile}
        onChange={(event) => handleChange(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => setDismissed(true)}
      />
      {open && (
        <ul id={listId} className="search-suggestions surface" role="listbox">
          {suggestions.map((item, index) => (
            <li
              key={item.key}
              id={optionId(index)}
              role="option"
              aria-selected={index === highlighted}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(item)}
              onMouseEnter={() => setHighlighted(index)}
            >
              <span>{item.name}</span>
              <kbd>@{item.key}</kbd>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

function findEngine(engines: SearchEngine[], key: string): SearchEngine {
  const engine = engines.find((item) => item.key === key) ?? engines[0];
  if (!engine) throw new Error("No search engines configured");
  return engine;
}
