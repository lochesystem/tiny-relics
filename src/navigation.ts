type Box = Pick<DOMRect, "left" | "top" | "width" | "height">;
export type Target = Box & { group?: Element | string | null };

// Use rendered positions: the same menu can be a row, a grid or a column.
export function neighbor(items: Target[], current: number, direction: string) {
  const from = items[current];
  if (!from || !from.width || !from.height)
    return items.findIndex((b) => b.width && b.height);
  const across = direction === "left" || direction === "right";
  const sign = direction === "left" || direction === "up" ? -1 : 1;
  const axis = across ? "left" : "top",
    cross = across ? "top" : "left";
  const size = across ? "width" : "height",
    span = across ? "height" : "width";
  let best = current,
    score = Infinity,
    inGroup = false;
  items.forEach((to, index) => {
    if (!to.width || !to.height || index === current) return;
    const gap =
      sign > 0
        ? to[axis] - from[axis] - from[size]
        : from[axis] - to[axis] - to[size];
    // Reject buttons in the same row/column even if their heights differ.
    if (gap < -1) return;
    const offset = Math.abs(
      to[cross] + to[span] / 2 - from[cross] - from[span] / 2,
    );
    const lateral = offset - (from[span] + to[span]) / 2;
    const same = !!from.group && from.group === to.group;
    // Never wrap sideways. Down can still reach a short final grid row.
    if (lateral >= 0 && (across || (!same && lateral > gap + 2))) return;
    if (inGroup && !same) return;
    const cost = gap + Math.max(0, lateral) * 2 + offset * 0.35;
    if ((same && !inGroup) || cost < score) {
      score = cost;
      best = index;
      inGroup = same;
    }
  });
  return best;
}

// The right stick reads the current menu without sending navigation actions.
export function scrollMenu(
  ui: HTMLElement,
  axes: readonly number[],
  dead: number,
  dt: number,
) {
  const x = axes[2] ?? 0,
    y = axes[3] ?? 0;
  const vertical = Math.abs(y) >= Math.abs(x);
  const value = vertical ? y : x;
  const threshold = Math.max(0.15, dead);
  if (Math.abs(value) <= threshold) return;

  const canScroll = (el: HTMLElement) => {
    const overflow = vertical
      ? el.scrollHeight - el.clientHeight
      : el.scrollWidth - el.clientWidth;
    if (overflow <= 1) return false;
    const css = getComputedStyle(el);
    return ["auto", "scroll"].includes(
      vertical ? css.overflowY : css.overflowX,
    );
  };
  const inner = Array.from(
    ui.querySelectorAll<HTMLElement>(".folioBody,.armGrid,#sheet,.scroll"),
  );
  const panel = ui.querySelector<HTMLElement>(".panel");
  const area =
    inner.find((el) => el.querySelector(".focus") && canScroll(el)) ??
    inner.find(canScroll) ??
    (panel && canScroll(panel) ? panel : null);
  if (!area) return;
  const strength = (Math.abs(value) - threshold) / (1 - threshold);
  const span = vertical ? area.clientHeight : area.clientWidth;
  const delta =
    Math.sign(value) *
    Math.max(1, Math.round(Math.max(360, span * 1.8) * strength * dt));
  if (vertical) area.scrollTop += delta;
  else area.scrollLeft += delta;
}
