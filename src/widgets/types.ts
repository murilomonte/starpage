import type { ComponentType } from "react";
import type { Config, Slot } from "../config/schema.ts";

export interface WidgetProps {
  config: Config;
  /** Slot of the widget in the desktop layout. */
  slot: Slot;
  /** Whether the widget is shown in the single column of small screens. */
  mobile: boolean;
}

export type WidgetComponent = ComponentType<WidgetProps>;
