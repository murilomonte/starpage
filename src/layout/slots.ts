import {
  SLOTS,
  type Config,
  type Slot,
  type WidgetName,
} from "../config/schema.ts";

export type SlotRow = "top" | "middle" | "bottom";
export type SlotColumn = "left" | "center" | "right";

export interface PlacedSlot {
  slot: Slot;
  row: SlotRow;
  column: SlotColumn;
  widgets: WidgetName[];
}

export interface PlacedWidget {
  name: WidgetName;
  /** Slot of the widget in the desktop layout. */
  slot: Slot;
}

/** Splits a slot name like `middle-right` into its row and column. */
export function slotPosition(slot: Slot): { row: SlotRow; column: SlotColumn } {
  const [row, column] = slot.split("-") as [SlotRow, SlotColumn];
  return { row, column };
}

/** The desktop slots that hold at least one widget, in reading order. */
export function placedSlots(layout: Config["layout"]): PlacedSlot[] {
  return SLOTS.flatMap((slot) => {
    const widgets = layout.desktop[slot] ?? [];
    return widgets.length > 0 ? [{ slot, ...slotPosition(slot), widgets }] : [];
  });
}

/**
 * The widgets in the order of the mobile column: first those listed in
 * `layout.mobile`, then the rest in reading order of the desktop layout.
 */
export function mobileOrder(layout: Config["layout"]): PlacedWidget[] {
  const readingOrder = placedSlots(layout).flatMap(({ slot, widgets }) =>
    widgets.map((name) => ({ name, slot })),
  );
  const listed = layout.mobile ?? [];
  const rank = (widget: PlacedWidget) => {
    const index = listed.indexOf(widget.name);
    return index === -1 ? listed.length : index;
  };
  return readingOrder.toSorted((a, b) => rank(a) - rank(b));
}
