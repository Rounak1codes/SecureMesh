import { useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * One styled tooltip for the whole app, replacing the browser's `title`
 * tooltip (a plain system box that ignores the theme and covers the control).
 *
 * Any element with `data-tip="..."` gets one; `data-tip-kbd="Ctrl K"` adds a
 * shortcut chip. The element keeps its own `aria-label`, so the tooltip is
 * visual only and hidden from assistive technology.
 *
 * Shown after a short pause, then instantly while moving along a toolbar
 * (as macOS does). Never on touchscreens: there is no hover to ask for it.
 */

interface Tip {
  text: string;
  kbd?: string;
  anchor: DOMRect;
}

const SHOW_DELAY_MS = 450;
/** After a tip closes, the next one within this window shows at once. */
const WARM_MS = 600;
const GAP = 8;
const EDGE = 8;

export function TooltipLayer() {
  const [tip, setTip] = useState<Tip | null>(null);
  const [position, setPosition] = useState<{ left: number; top: number; above: boolean } | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia?.("(hover: none)").matches) return;

    let current: HTMLElement | null = null;
    let timer = 0;
    let lastHidden = 0;

    const hide = () => {
      window.clearTimeout(timer);
      if (current) lastHidden = Date.now();
      current = null;
      setTip(null);
    };

    const show = (el: HTMLElement) => {
      const text = el.dataset.tip;
      if (!text) return;
      setTip({ text, kbd: el.dataset.tipKbd, anchor: el.getBoundingClientRect() });
    };

    const target = (node: EventTarget | null) =>
      node instanceof Element ? node.closest<HTMLElement>("[data-tip]") : null;

    const onOver = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const el = target(event.target);
      if (el === current) return;
      window.clearTimeout(timer);
      if (!el) {
        hide();
        return;
      }
      const warm = Date.now() - lastHidden < WARM_MS || current !== null;
      current = el;
      setTip(null);
      timer = window.setTimeout(() => show(el), warm ? 0 : SHOW_DELAY_MS);
    };

    // Keyboard users get the same hint when a control takes visible focus.
    const onFocus = (event: FocusEvent) => {
      const el = target(event.target);
      if (!el || !el.matches(":focus-visible")) return;
      window.clearTimeout(timer);
      current = el;
      show(el);
    };

    window.addEventListener("pointerover", onOver);
    window.addEventListener("pointerdown", hide, true);
    window.addEventListener("keydown", hide, true);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("blur", hide);
    window.addEventListener("focusin", onFocus);
    window.addEventListener("focusout", hide);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", hide, true);
      window.removeEventListener("keydown", hide, true);
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("blur", hide);
      window.removeEventListener("focusin", onFocus);
      window.removeEventListener("focusout", hide);
    };
  }, []);

  // Below the control when there is room, above it otherwise, and always
  // inside the window horizontally.
  useLayoutEffect(() => {
    if (!tip || !box.current) {
      setPosition(null);
      return;
    }
    const { width, height } = box.current.getBoundingClientRect();
    const { anchor } = tip;
    const above = anchor.bottom + GAP + height > window.innerHeight - EDGE;
    const centre = anchor.left + anchor.width / 2;
    const left = Math.min(Math.max(centre - width / 2, EDGE), window.innerWidth - width - EDGE);
    const top = above ? anchor.top - GAP - height : anchor.bottom + GAP;
    setPosition({ left, top, above });
  }, [tip]);

  if (!tip) return null;
  return (
    <div
      ref={box}
      className={`tooltip${position?.above ? " tooltip--above" : ""}`}
      style={position ? { left: position.left, top: position.top } : { left: -9999, top: -9999 }}
      aria-hidden="true"
    >
      <span>{tip.text}</span>
      {tip.kbd && <kbd>{tip.kbd}</kbd>}
    </div>
  );
}
