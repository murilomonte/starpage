import type { WidgetName } from "../config/schema.ts";
import { Clock } from "./clock/Clock.tsx";
import { placeholder } from "./Placeholder.tsx";
import { Search } from "./search/Search.tsx";
import type { WidgetComponent } from "./types.ts";

/**
 * Maps each widget name to its component. To add a widget, add its name to
 * `WIDGETS` and its options to the schema, then register its component here.
 */
export const WIDGET_REGISTRY: Record<WidgetName, WidgetComponent> = {
  clock: Clock,
  search: Search,
  shortcuts: placeholder("shortcuts"),
};
