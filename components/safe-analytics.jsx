"use client";

import { Analytics } from "@vercel/analytics/next";

function sanitizeAnalyticsEvent(event) {
  if (!event?.url) return event;
  try {
    const parsed = new URL(event.url, window.location.origin);
    if (
      parsed.pathname.startsWith("/sign-in") ||
      parsed.pathname.startsWith("/sign-up")
    ) {
      return null;
    }
    parsed.search = "";
    parsed.hash = "";
    return { ...event, url: parsed.toString() };
  } catch {
    return null;
  }
}

export default function SafeAnalytics() {
  return <Analytics beforeSend={sanitizeAnalyticsEvent} />;
}
