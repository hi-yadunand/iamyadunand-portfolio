"use client";

import { useEffect, useState } from "react";
import { CONSENT_COOKIE, CONSENT_EVENT, openConsentSettings, readCookie, saveConsent } from "./preferences";

/**
 * Asks once whether Google Analytics may set cookies. Until the visitor accepts,
 * Consent Mode keeps analytics_storage denied (set in the head before Tag Manager loads).
 */
export function ConsentBanner() {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let timer;
    const saved = readCookie(CONSENT_COOKIE);
    // Let the page loader finish before asking.
    if (saved !== "granted" && saved !== "denied") timer = window.setTimeout(() => setOpen(true), 1600);
    const reopen = () => { window.clearTimeout(timer); setOpen(true); };
    window.addEventListener(CONSENT_EVENT, reopen);
    return () => { window.clearTimeout(timer); window.removeEventListener(CONSENT_EVENT, reopen); };
  }, []);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(frame);
  }, [open]);

  const choose = granted => {
    saveConsent(granted);
    setShown(false);
    window.setTimeout(() => setOpen(false), 450);
  };

  if (!open) return null;
  return (
    <section
      className="consent"
      data-shown={shown ? "" : undefined}
      role="dialog"
      aria-modal="false"
      aria-label="Cookie consent"
      aria-describedby="consent-text"
    >
      <p id="consent-text" className="consent__text">
        This site uses cookies for analytics, session recordings and error tracking. <a href="/privacy#cookies">Privacy Policy</a>
      </p>
      <div className="consent__actions">
        <button type="button" className="consent__button" onClick={() => choose(false)}>Decline</button>
        <button type="button" className="consent__button consent__button--solid" onClick={() => choose(true)}>Accept</button>
      </div>
    </section>
  );
}

/** Reopens the consent choice, for the privacy page. */
export function CookieSettingsButton({ className = "" }) {
  return (
    <button
      type="button"
      className={`consent__button ${className}`.trim()}
      onClick={openConsentSettings}
    >
      Change cookie settings
    </button>
  );
}
