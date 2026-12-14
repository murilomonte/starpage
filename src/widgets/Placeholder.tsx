import type { WidgetComponent } from "./types.ts";

/** Temporary stand-in for widgets that are not implemented yet. */
export function placeholder(name: string): WidgetComponent {
  function Placeholder() {
    return <div className="surface widget-placeholder">{name}</div>;
  }
  Placeholder.displayName = `Placeholder(${name})`;
  return Placeholder;
}
