const GAP = 6;
const EDGE = 8;
// Fields up to this wide, like on phones, get a list of the same width.
const NARROW = 448;
// Below the field unless there's less room than this and more above.
const ENOUGH = 240;

/**
 * Puts the open list under its field, or above it near the bottom of the
 * screen. Tells the styles how wide it should be (--tilfon-fit) and how tall
 * it can be (--tilfon-space).
 */
export function placeList(list: HTMLElement, field: HTMLElement): void {
  const box = field.getBoundingClientRect();
  // What's really visible: on phones the keyboard covers part of the page.
  const view = window.visualViewport;
  const top = view?.offsetTop ?? 0;
  const bottom = top + (view?.height ?? window.innerHeight);
  const below = bottom - box.bottom - GAP - EDGE;
  const above = box.top - top - GAP - EDGE;
  const opensUp = below < ENOUGH && above > below;

  // In the browser's top layer, positions count from the page. Browsers
  // without one get a list positioned inside the field's own element.
  const inTopLayer = typeof list.showPopover === "function";
  const origin = inTopLayer
    ? { left: -window.scrollX, top: -window.scrollY }
    : (list.offsetParent ?? document.documentElement).getBoundingClientRect();

  const { style } = list;
  style.setProperty("--tilfon-fit", box.width > NARROW ? "20rem" : `${box.width}px`);
  style.setProperty("--tilfon-space", `${Math.max(opensUp ? above : below, 160)}px`);
  style.position = "absolute";
  style.inset = "auto";
  style.margin = "0";
  const rightmost = document.documentElement.clientWidth - list.offsetWidth - EDGE;
  style.left = `${Math.max(Math.min(box.left, rightmost), 0) - origin.left}px`;
  style.top = `${(opensUp ? box.top - GAP : box.bottom + GAP) - origin.top}px`;
  // Hangs from its bottom edge when above, so it stays put as a search shortens it.
  style.transform = opensUp ? "translateY(-100%)" : "none";
}
