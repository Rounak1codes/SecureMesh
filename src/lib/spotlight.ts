/**
 * Pointer spotlight: the card under the cursor gets `data-lit` plus its local
 * pointer position in `--mx` / `--my`, which polish.css turns into a soft light
 * on the surface and border. One listener for the whole app, one style write
 * per animation frame, nothing on touch-only devices.
 */
const LIT_SELECTOR = [
  ".panel",
  ".ixigo-transit-card",
  ".map-stat-chip",
  ".map-recent-item",
  ".map-selected-card",
  ".peer-row",
  ".intel-doc-item",
  ".intel-metric-box",
  ".ai-drawer__chip",
].join(",");

export function installSpotlight(): void {
  if (typeof window === "undefined") return;
  if (!window.matchMedia("(hover: hover)").matches) return;

  let lit: HTMLElement | null = null;
  let pending: PointerEvent | null = null;
  let frame = 0;

  const clear = () => {
    lit?.removeAttribute("data-lit");
    lit = null;
  };

  const update = () => {
    frame = 0;
    const event = pending;
    if (!event) return;
    const target = event.target instanceof Element ? event.target : null;
    const next = target?.closest<HTMLElement>(LIT_SELECTOR) ?? null;
    if (next !== lit) clear();
    if (!next) return;
    const box = next.getBoundingClientRect();
    next.style.setProperty("--mx", `${event.clientX - box.left}px`);
    next.style.setProperty("--my", `${event.clientY - box.top}px`);
    if (!lit) {
      next.setAttribute("data-lit", "");
      lit = next;
    }
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      pending = event;
      if (!frame) frame = requestAnimationFrame(update);
    },
    { passive: true },
  );
  document.documentElement.addEventListener("pointerleave", clear);
  window.addEventListener("blur", clear);
}
