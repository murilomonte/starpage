import type { CSSProperties } from "react";
import type { Config } from "../config/schema.ts";
import { useMediaQuery } from "../hooks/useMediaQuery.ts";
import { WIDGET_REGISTRY } from "../widgets/registry.ts";
import { mobileOrder, placedSlots } from "./slots.ts";
import "./grid.css";

interface GridProps {
  config: Config;
}

/** Breakpoint below which the single-column mobile layout is used. */
export const MOBILE_QUERY = "(max-width: 720px)";

/**
 * Places the widgets in the 3x3 grid, or in a single column on small screens,
 * following `layout.desktop` and `layout.mobile`.
 */
export function Grid({ config }: GridProps) {
  const mobile = useMediaQuery(MOBILE_QUERY);
  return mobile ? (
    <MobileColumn config={config} />
  ) : (
    <DesktopGrid config={config} />
  );
}

function DesktopGrid({ config }: GridProps) {
  return (
    <main className="grid">
      {placedSlots(config.layout).map(({ slot, row, column, widgets }) => (
        <div
          key={slot}
          className="grid-slot"
          data-row={row}
          data-column={column}
          style={{ "--slot": slot } as CSSProperties}
        >
          {widgets.map((name) => {
            const Widget = WIDGET_REGISTRY[name];
            return (
              <Widget key={name} config={config} slot={slot} mobile={false} />
            );
          })}
        </div>
      ))}
    </main>
  );
}

function MobileColumn({ config }: GridProps) {
  return (
    <main className="mobile-column">
      {mobileOrder(config.layout).map(({ name, slot }) => {
        const Widget = WIDGET_REGISTRY[name];
        return <Widget key={name} config={config} slot={slot} mobile />;
      })}
    </main>
  );
}
