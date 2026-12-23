import { startPostHog, stopPostHog } from "./posthog.js";

// First-party preference cookies shared by the theme switch and the analytics consent banner.
export const THEME_COOKIE = "yadunand-theme";
export const CONSENT_COOKIE = "yadunand-consent";
export const CONSENT_EVENT = "yadunand:consent-open";
const YEAR = 60 * 60 * 24 * 365;

export function readCookie(name) {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export function writeCookie(name, value, maxAge = YEAR) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; SameSite=Lax${secure}`;
}

/** Sends a Consent Mode v2 update to Google Tag Manager, opts PostHog in or out, and remembers the choice. */
export function saveConsent(granted) {
  const state = granted ? "granted" : "denied";
  writeCookie(CONSENT_COOKIE, state, granted ? YEAR : YEAR / 2);
  gtag("consent", "update", { analytics_storage: state });
  window.dataLayer.push({ event: "consent_update", analytics_consent: state });
  if (granted) startPostHog();
  else stopPostHog();
  if (!granted) clearAnalyticsCookies();
}

// Remove Google Analytics cookies left from an earlier "accept".
function clearAnalyticsCookies() {
  const host = location.hostname;
  const domains = ["", host, `.${host}`, `.${host.split(".").slice(-2).join(".")}`];
  for (const name of document.cookie.split(";").map(c => c.split("=")[0].trim())) {
    if (!/^_ga(_|$)|^_gid$|^_gat/.test(name)) continue;
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/${domain ? `; Domain=${domain}` : ""}`;
    }
  }
}

// Tag Manager reads consent commands only as an arguments object, as gtag() pushes them.
function gtag() {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(arguments);
}

export function openConsentSettings() {
  window.dispatchEvent(new Event(CONSENT_EVENT));
}
