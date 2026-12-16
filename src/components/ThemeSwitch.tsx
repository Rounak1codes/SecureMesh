import type { MouseEvent } from "react";
import { flushSync } from "react-dom";
import { MoonStarsIcon, SunIcon } from "@phosphor-icons/react";
import { useTheme, type ThemePreference } from "../lib/theme";

/**
 * Two-state Light / Dark theme switch.
 *
 * Where the webview supports view transitions, the new theme spreads out as a
 * circle from the button that was pressed; otherwise it switches instantly.
 */
export function ThemeSwitch() {
  const { preference, setPreference } = useTheme();

  const choose = (next: ThemePreference, event: MouseEvent<HTMLButtonElement>) => {
    if (next === preference) return;
    const root = document.documentElement;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("startViewTransition" in document)) {
      setPreference(next);
      return;
    }

    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    // One snapshot of the whole page, so the reveal covers header and dock too.
    root.classList.add("theme-transition");
    const transition = document.startViewTransition(() => {
      root.setAttribute("data-theme", next);
      flushSync(() => setPreference(next));
    });
    transition.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          {
            duration: 560,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {});
    transition.finished.finally(() => root.classList.remove("theme-transition"));
  };

  return (
    <div className="theme-switch theme-switch--minimal" role="group" aria-label="Theme mode">
      <button
        type="button"
        className={`theme-switch__btn ${preference === "light" ? "theme-switch__btn--active" : ""}`}
        aria-pressed={preference === "light"}
        aria-label="Light mode"
        data-tip="Switch to Light mode"
        onClick={(event) => choose("light", event)}
      >
        <SunIcon size={15} weight={preference === "light" ? "fill" : "regular"} aria-hidden="true" />
      </button>

      <button
        type="button"
        className={`theme-switch__btn ${preference === "dark" ? "theme-switch__btn--active" : ""}`}
        aria-pressed={preference === "dark"}
        aria-label="Dark mode"
        data-tip="Switch to Dark mode"
        onClick={(event) => choose("dark", event)}
      >
        <MoonStarsIcon size={15} weight={preference === "dark" ? "fill" : "regular"} aria-hidden="true" />
      </button>
    </div>
  );
}
