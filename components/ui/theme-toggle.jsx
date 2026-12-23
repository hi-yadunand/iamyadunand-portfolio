"use client";

import { useEffect, useState } from "react";

const KEY = "yadunand-theme";

/** Switches the whole site between the dark and light themes and remembers the choice. */
export function ThemeToggle() {
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    // The head script applies the saved theme before paint; re-apply it here in
    // case a client re-render put the server's data-theme="dark" back.
    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch {}
    const html = document.documentElement;
    if (saved === "light" && html.getAttribute("data-theme") !== "light") html.setAttribute("data-theme", "light");
    setTheme(html.getAttribute("data-theme") === "light" ? "light" : "dark");
  }, []);

  const toggle = () => {
    const next = theme === "light" ? "dark" : "light";
    const html = document.documentElement;
    html.setAttribute("data-theme-switching", "");
    html.setAttribute("data-theme", next);
    try { localStorage.setItem(KEY, next); } catch {}
    setTheme(next);
    window.setTimeout(() => html.removeAttribute("data-theme-switching"), 500);
  };

  const light = theme === "light";
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-pressed={light}
      aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
    >
      <span className="theme-toggle__track" aria-hidden="true">
        <span className="theme-toggle__thumb">
          {light ? (
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" /></svg>
          ) : (
            <svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>
          )}
        </span>
      </span>
      <span>{light ? "Light" : "Dark"}</span>
    </button>
  );
}
