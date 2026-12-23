import posthog from "posthog-js";

// PostHog starts only after the visitor accepts analytics: before that it sends nothing,
// not even its config or feature-flag requests, and stores nothing in the browser.
const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

export function startPostHog() {
  if (!token || !host) return;
  if (!posthog.__loaded) {
    posthog.init(token, {
      api_host: host,
      ui_host: "https://eu.posthog.com",
      defaults: "2026-08-30",
      capture_exceptions: true,
      opt_out_capturing_by_default: true,
      opt_out_persistence_by_default: true,
      session_recording: { maskAllInputs: true },
    });
  }
  if (!posthog.has_opted_in_capturing()) posthog.opt_in_capturing({ captureEventName: false });
}

export function stopPostHog() {
  if (posthog.__loaded) posthog.opt_out_capturing();
  // Remove anything an earlier "accept" left behind.
  for (const key of Object.keys(localStorage)) {
    if (/^ph_|^__ph_opt_in_out_/.test(key)) localStorage.removeItem(key);
  }
  for (const name of document.cookie.split(";").map(c => c.split("=")[0].trim())) {
    if (/^ph_/.test(name)) document.cookie = `${name}=; Max-Age=0; Path=/`;
  }
}
