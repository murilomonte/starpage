import { slotPosition } from "../../layout/slots.ts";
import type { WidgetProps } from "../types.ts";
import { initials } from "./initials.ts";
import "./shortcuts.css";

/**
 * Bar of shortcut links. Vertical on the left and right columns of the
 * desktop grid, horizontal elsewhere and on small screens.
 */
export function Shortcuts({ config, slot, mobile }: WidgetProps) {
  const shortcuts = config.shortcuts.filter((shortcut) => shortcut.enabled);
  if (shortcuts.length === 0) return null;

  const { column } = slotPosition(slot);
  const vertical = !mobile && column !== "center";

  return (
    <nav
      className="shortcuts surface"
      aria-label="Shortcuts"
      data-orientation={vertical ? "vertical" : "horizontal"}
    >
      {shortcuts.map((shortcut, index) => (
        <a
          key={index}
          className="shortcut"
          href={shortcut.url}
          title={shortcut.name}
          aria-label={shortcut.name}
        >
          <span className="shortcut-icon" aria-hidden="true">
            {initials(shortcut.name)}
          </span>
        </a>
      ))}
    </nav>
  );
}
