/**
 * Prompt 17 integrations: env flags, the consent cookie, GA4 event
 * classification, WhatsApp links, the newsletter provider and confirmation,
 * and the HubSpot CRM client (fetch mocked; no network).
 */
import { describe, expect, it, vi } from "vitest";
import { envFlag } from "@/config/integrations";
import { whatsappHref } from "@/config/site";
import { uiCopy } from "@/content/ui";
import { classifyClick } from "@/lib/analytics";
import {
  CONSENT_COOKIE,
  CONSENT_MAX_AGE,
  CONSENT_VERSION,
  parseConsent,
  serializeConsent,
} from "@/lib/consent";
import { getCrm, hubspotCrm, noteBody, type CrmLead } from "@/lib/crm/hubspot";
import { confirmNewsletter } from "@/lib/newsletter/confirm";
import { brevoProvider, getNewsletterProvider } from "@/lib/newsletter/provider";

const json = (status: number, body: unknown = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

describe("env flags", () => {
  it("only 'true'/'false' override the default", () => {
    expect(envFlag(undefined, true)).toBe(true);
    expect(envFlag("", false)).toBe(false);
    expect(envFlag("false", true)).toBe(false);
    expect(envFlag("true", false)).toBe(true);
    expect(envFlag("yes", false)).toBe(false);
  });
});

describe("consent cookie", () => {
  it("round-trips a choice and lasts about 6 months", () => {
    const at = new Date("2026-12-03T10:00:00Z");
    const cookie = serializeConsent({ analytics: true, embeds: false }, at, true);
    expect(cookie).toContain(`Max-Age=${CONSENT_MAX_AGE}`);
    expect(CONSENT_MAX_AGE / 86400).toBeGreaterThanOrEqual(180);
    expect(CONSENT_MAX_AGE / 86400).toBeLessThanOrEqual(186);
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).toContain("Secure");
    const header = `other=1; ${cookie.split(";")[0]}; _ga=GA1`;
    expect(parseConsent(header)).toEqual({
      v: CONSENT_VERSION,
      analytics: true,
      embeds: false,
      at: at.toISOString(),
    });
  });

  it("treats missing, old-version or malformed cookies as no choice", () => {
    expect(parseConsent(undefined)).toBeNull();
    expect(parseConsent("other=1")).toBeNull();
    expect(parseConsent(`${CONSENT_COOKIE}=not-json`)).toBeNull();
    const old = encodeURIComponent(JSON.stringify({ v: 0, analytics: true, embeds: true }));
    expect(parseConsent(`${CONSENT_COOKIE}=${old}`)).toBeNull();
    const wrong = encodeURIComponent(
      JSON.stringify({ v: CONSENT_VERSION, analytics: "yes", embeds: true }),
    );
    expect(parseConsent(`${CONSENT_COOKIE}=${wrong}`)).toBeNull();
  });

  it("omits Secure on plain http (local development)", () => {
    expect(serializeConsent({ analytics: false, embeds: false })).not.toContain("Secure");
  });
});

describe("GA4 click events", () => {
  const page = { pagePath: "/contact" };

  it("classifies contact links without sending the number or address", () => {
    expect(
      classifyClick({
        ...page,
        href: "tel:+922112345678",
        label: "+92 21 1234 5678",
        location: "footer",
      }),
    ).toEqual({
      event: "phone_click",
      params: { location: "footer", page_path: "/contact" },
    });
    expect(
      classifyClick({ ...page, href: "mailto:hello@bluedge.test", label: "hello@bluedge.test" })
        ?.params,
    ).toEqual({
      location: "page",
      page_path: "/contact",
    });
    expect(classifyClick({ ...page, href: "https://wa.me/923001234567?text=Hi" })?.event).toBe(
      "whatsapp_click",
    );
  });

  it("classifies downloads explicitly or by URL", () => {
    expect(
      classifyClick({
        ...page,
        href: "https://cdn.sanity.io/files/x/y/abc.pdf",
        track: "datasheet_download",
        label: "cisco-catalyst-9300",
      }),
    ).toMatchObject({ event: "datasheet_download", params: { label: "cisco-catalyst-9300" } });
    expect(classifyClick({ ...page, href: "/datasheets/placeholder-datasheet.pdf" })?.event).toBe(
      "datasheet_download",
    );
    expect(classifyClick({ ...page, href: "/case-studies/managed-soc.pdf" })?.event).toBe(
      "case_study_download",
    );
  });

  it("reports calls to action with their location and tidied text", () => {
    expect(
      classifyClick({
        ...page,
        href: "/contact",
        isCta: true,
        location: "hero",
        label: "  Talk to an\n  Engineer  ",
      }),
    ).toEqual({
      event: "cta_click",
      params: { location: "hero", page_path: "/contact", label: "Talk to an Engineer" },
    });
  });

  it("ignores ordinary links and unknown data-track values", () => {
    expect(classifyClick({ ...page, href: "/services" })).toBeNull();
    expect(classifyClick({ ...page, href: "/services", track: "something_else" })).toBeNull();
  });
});

describe("WhatsApp links", () => {
  it("pre-fills a message naming the current page", () => {
    const href = whatsappHref(
      "923001234567",
      uiCopy.whatsappMessage("https://bluedge.test/services/cybersecurity"),
    );
    const url = new URL(href);
    expect(url.origin + url.pathname).toBe("https://wa.me/923001234567");
    expect(url.searchParams.get("text")).toContain("https://bluedge.test/services/cybersecurity");
    expect(whatsappHref("923001234567")).toBe("https://wa.me/923001234567");
  });
});

describe("newsletter provider (Brevo)", () => {
  it("adds a confirmed contact to the list (updating existing contacts)", async () => {
    const fetchFn = vi.fn(async () => new Response(null, { status: 201 }));
    await brevoProvider("xkeysib-test", 7, fetchFn as never).addConfirmedSubscriber(
      "reader@example.com",
    );
    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.brevo.com/v3/contacts");
    expect((init.headers as Record<string, string>)["api-key"]).toBe("xkeysib-test");
    expect(JSON.parse(init.body as string)).toEqual({
      email: "reader@example.com",
      listIds: [7],
      updateEnabled: true,
    });
  });

  it("throws on API errors and is off unless fully configured", async () => {
    const fetchFn = vi.fn(async () => json(401, { message: "Key not found" }));
    await expect(
      brevoProvider("bad", 7, fetchFn as never).addConfirmedSubscriber("a@b.co"),
    ).rejects.toThrow(/Brevo 401/);
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(getNewsletterProvider({})).toBeNull();
    expect(
      getNewsletterProvider({
        NEWSLETTER_PROVIDER: "brevo",
        BREVO_API_KEY: "k",
      }),
    ).toBeNull();
    expect(
      getNewsletterProvider({
        NEWSLETTER_PROVIDER: "brevo",
        BREVO_API_KEY: "k",
        BREVO_LIST_ID: "3",
      })?.name,
    ).toBe("brevo");
    err.mockRestore();
  });
});

describe("newsletter confirmation", () => {
  const token = "a".repeat(64);

  it("confirms, then syncs to the provider", async () => {
    const repo = { confirmSubscriber: vi.fn(async () => ({ email: "reader@example.com" })) };
    const provider = { name: "brevo", addConfirmedSubscriber: vi.fn(async () => {}) };
    expect(await confirmNewsletter(token, { repo, provider })).toBe(true);
    expect(provider.addConfirmedSubscriber).toHaveBeenCalledWith("reader@example.com");
  });

  it("rejects malformed and unknown tokens without syncing", async () => {
    const repo = { confirmSubscriber: vi.fn(async () => null) };
    const provider = { name: "brevo", addConfirmedSubscriber: vi.fn(async () => {}) };
    expect(await confirmNewsletter("short", { repo, provider })).toBe(false);
    expect(repo.confirmSubscriber).not.toHaveBeenCalled();
    expect(await confirmNewsletter(token, { repo, provider })).toBe(false);
    expect(provider.addConfirmedSubscriber).not.toHaveBeenCalled();
  });

  it("keeps the confirmation when the provider fails", async () => {
    const repo = { confirmSubscriber: vi.fn(async () => ({ email: "reader@example.com" })) };
    const provider = {
      name: "brevo",
      addConfirmedSubscriber: vi.fn(async () => Promise.reject(new Error("down"))),
    };
    const log = vi.fn();
    expect(await confirmNewsletter(token, { repo, provider, log })).toBe(true);
    expect(log).toHaveBeenCalledWith(expect.stringMatching(/brevo/), expect.any(Error));
  });
});

describe("HubSpot CRM", () => {
  const lead: CrmLead = {
    kind: "quote",
    name: "Ayesha Khan Malik",
    email: "ayesha@example.com",
    phone: "+92 300 1234567",
    company: "Acme <Textiles>",
    service: "Cybersecurity",
    message: "Two firewalls & a review.",
    details: [{ label: "Budget range", value: "PKR 1–5 million" }],
    reference: "quote_1",
    sourcePage: "/contact",
  };

  it("creates a lead contact and attaches a note", async () => {
    const fetchFn = vi
      .fn()
      .mockResolvedValueOnce(json(201, { id: "501" }))
      .mockResolvedValueOnce(json(201, { id: "900" }));
    await hubspotCrm("pat-test", fetchFn as never).pushLead(lead);

    const [contactUrl, contactInit] = fetchFn.mock.calls[0] as [string, RequestInit];
    expect(contactUrl).toBe("https://api.hubapi.com/crm/v3/objects/contacts");
    expect((contactInit.headers as Record<string, string>).authorization).toBe("Bearer pat-test");
    expect(JSON.parse(contactInit.body as string).properties).toEqual({
      email: "ayesha@example.com",
      firstname: "Ayesha",
      lastname: "Khan Malik",
      phone: "+92 300 1234567",
      company: "Acme <Textiles>",
      lifecyclestage: "lead",
    });

    const note = JSON.parse((fetchFn.mock.calls[1] as [string, RequestInit])[1].body as string);
    expect(note.associations[0]).toMatchObject({ to: { id: "501" } });
    expect(note.properties.hs_note_body).toContain("Reference: quote_1");
  });

  it("updates an existing contact (409) by email without touching its lifecycle stage", async () => {
    const fetchFn = vi
      .fn()
      .mockResolvedValueOnce(json(409, { message: "Contact already exists" }))
      .mockResolvedValueOnce(json(200, { id: "77" }))
      .mockResolvedValueOnce(json(201, { id: "901" }));
    await hubspotCrm("pat-test", fetchFn as never).pushLead(lead);
    const [url, init] = fetchFn.mock.calls[1] as [string, RequestInit];
    expect(url).toContain("/crm/v3/objects/contacts/ayesha%40example.com?idProperty=email");
    expect(init.method).toBe("PATCH");
    expect(JSON.parse(init.body as string).properties).not.toHaveProperty("lifecyclestage");
    expect(
      JSON.parse((fetchFn.mock.calls[2] as [string, RequestInit])[1].body as string).associations[0]
        .to.id,
    ).toBe("77");
  });

  it("throws on API errors, escapes HTML in notes and stays off by default", async () => {
    const fetchFn = vi.fn().mockResolvedValueOnce(json(401, { message: "bad token" }));
    await expect(hubspotCrm("x", fetchFn as never).pushLead(lead)).rejects.toThrow(
      /HubSpot contact create 401/,
    );
    expect(noteBody(lead)).toContain("Two firewalls &amp; a review.");
    expect(noteBody(lead)).not.toContain("<Textiles>");
    expect(getCrm({})).toBeNull();
    expect(getCrm({ HUBSPOT_ENABLED: "false", HUBSPOT_ACCESS_TOKEN: "t" })).toBeNull();
    expect(getCrm({ HUBSPOT_ENABLED: "true", HUBSPOT_ACCESS_TOKEN: "t" })?.name).toBe("hubspot");
  });
});
