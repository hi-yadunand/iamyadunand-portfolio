"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

export function ThemeSwitcher() {
  const [theme, setTheme] = useState("light");
  const active = useRef(null);
  const requested = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    function sync() {
      try {
        root.dataset.theme = localStorage.getItem("portfolio-theme") === "dark" ? "dark" : "light";
      } catch {
        // Storage may be blocked. Keep the current document's choice.
      }
      setTheme(root.dataset.theme || "light");
    }
    sync();
    window.addEventListener("pageshow", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("pageshow", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function choose(event, button = event.currentTarget) {
    const root = document.documentElement;
    const next = button.value;
    if (next === (active.current ? requested.current : root.dataset.theme)) return;
    requested.current = next;
    const apply = () => {
      // Skipping a pending snapshot can still run its update callback.
      if (requested.current !== next) return;
      root.dataset.theme = next;
      flushSync(() => setTheme(next));
      try { localStorage.setItem("portfolio-theme", next); } catch {}
    };

    active.current?.skipTransition();
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }

    const box = button.getBoundingClientRect();
    const keyboard = event.detail === 0 && event.clientX === 0 && event.clientY === 0;
    const x = keyboard ? box.left + box.width / 2 : event.clientX;
    const y = keyboard ? box.top + box.height / 2 : event.clientY;
    const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));

    root.style.setProperty("--theme-origin", `${x}px ${y}px`);
    root.style.setProperty("--theme-radius", `${radius}px`);
    root.setAttribute("data-theme-transition", "");
    const transition = document.startViewTransition(apply);
    // A second selection can skip the snapshot before the browser paints it.
    transition.ready.catch(() => {});
    active.current = transition;
    // During a snapshot some browsers send clicks to <html>. Keep both
    // choices responsive if the visitor reverses the reveal mid-animation.
    function onSnapshotClick(click) {
      if (active.current !== transition || click.target !== root) return;
      for (const option of button.parentElement.children) {
        const rect = option.getBoundingClientRect();
        if (click.clientX >= rect.left && click.clientX <= rect.right &&
            click.clientY >= rect.top && click.clientY <= rect.bottom) {
          choose(click, option);
          break;
        }
      }
    }
    document.addEventListener("click", onSnapshotClick);

    function cleanup() {
      document.removeEventListener("click", onSnapshotClick);
      if (active.current !== transition) return;
      active.current = null;
      root.removeAttribute("data-theme-transition");
      root.style.removeProperty("--theme-origin");
      root.style.removeProperty("--theme-radius");
    }
    transition.finished.then(cleanup, cleanup);
  }

  return (
    <div className="theme-switcher" role="group" aria-label="Color theme">
      <button type="button" value="light" aria-label="Light" aria-pressed={theme === "light"} onClick={choose}>
        <Sun size={18} aria-hidden="true" />
      </button>
      <button type="button" value="dark" aria-label="Dark" aria-pressed={theme === "dark"} onClick={choose}>
        <Moon size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
