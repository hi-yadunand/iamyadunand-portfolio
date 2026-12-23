"use client";

import { useEffect, useState } from "react";
import { THEME_COOKIE, readCookie, writeCookie } from "./preferences";

const current = () => (document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");

/** Switches the whole site between the light and dark themes and remembers the choice in a cookie. */
export function ThemeToggle({ className = "" }) {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    // The head script applies the saved theme before paint; re-apply it here in
    // case a client re-render put the server's data-theme="light" back.
    const saved = readCookie(THEME_COOKIE);
    const html = document.documentElement;
    if ((saved === "dark" || saved === "light") && html.getAttribute("data-theme") !== saved) {
      html.setAttribute("data-theme", saved);
    }
    setTheme(current());
    // Keep every switch (menu and footer) in step when either one changes the theme.
    const observer = new MutationObserver(() => setTheme(current()));
    observer.observe(html, { attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    const next = current() === "light" ? "dark" : "light";
    const html = document.documentElement;
    html.setAttribute("data-theme-switching", "");
    html.setAttribute("data-theme", next);
    try { writeCookie(THEME_COOKIE, next); } catch {}
    setTheme(next);
    window.setTimeout(() => html.removeAttribute("data-theme-switching"), 500);
  };

  const light = theme === "light";
  return (
    <button
      type="button"
      className={`theme-toggle ${className}`.trim()}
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
    </button>
  );
}
