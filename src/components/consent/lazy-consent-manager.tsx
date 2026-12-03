"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type { ConsentManager as ConsentManagerType } from "./consent-manager";

/**
 * ConsentManager renders nothing on the server (the choice lives in a browser
 * cookie), so it loads as its own chunk after hydration instead of adding to
 * every page's first-load JS. The banner appears a moment after the page.
 */
const ConsentManager = dynamic(() => import("./consent-manager").then((m) => m.ConsentManager), {
  ssr: false,
});

export function LazyConsentManager(props: ComponentProps<typeof ConsentManagerType>) {
  return <ConsentManager {...props} />;
}
