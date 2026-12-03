"use client";

import { useEffect } from "react";
import { captureUtm } from "@/lib/attribution";

/** Remembers the landing page's UTM tags for later form submissions. Renders nothing. */
export function UtmCapture() {
  useEffect(captureUtm, []);
  return null;
}
