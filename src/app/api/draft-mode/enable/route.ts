import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { NextResponse } from "next/server";
import { sanityClient } from "@/sanity/client";

/**
 * Turns on Draft Mode for editors. Called by the Studio's Presentation tool
 * with a short-lived secret, which is checked against Sanity using the Viewer
 * token (SANITY_API_READ_TOKEN), so nobody else can switch it on.
 */
const token = process.env.SANITY_API_READ_TOKEN;

export const GET =
  sanityClient && token
    ? defineEnableDraftMode({ client: sanityClient.withConfig({ token }) }).GET
    : () => NextResponse.json({ message: "Draft Mode is not configured" }, { status: 404 });
