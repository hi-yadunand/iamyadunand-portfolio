import { startPostHog } from "./components/ui/posthog.js";

// Start PostHog on page load only for visitors who already pressed "Accept".
if (/(?:^|;\s*)yadunand-consent=granted(?:;|$)/.test(document.cookie)) {
  startPostHog();
}

if (process.env.NODE_ENV !== "production") {
  const missing = !process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN
    ? "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN"
    : !process.env.NEXT_PUBLIC_POSTHOG_HOST ? "NEXT_PUBLIC_POSTHOG_HOST" : null;
  if (missing) {
    throw new Error(`${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`);
  }
}
