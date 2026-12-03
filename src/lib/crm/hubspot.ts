/**
 * Optional CRM sync: each new enquiry or quote becomes (or updates) a HubSpot
 * contact with lifecycle stage "lead", plus a note with the request. Off
 * unless HUBSPOT_ENABLED=true and HUBSPOT_ACCESS_TOKEN (a private-app token
 * with crm.objects.contacts.write and crm.objects.notes... write scopes) are set.
 * Only standard HubSpot properties are used, so no portal setup is needed.
 */

export type CrmLead = {
  kind: "enquiry" | "quote";
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  /** Human-readable service name. */
  service: string;
  message: string;
  /** Quote-only details, already formatted for people. */
  details?: { label: string; value: string }[];
  /** Our database ID, for cross-reference. */
  reference: string;
  sourcePage?: string | null;
};

export interface Crm {
  name: string;
  pushLead(lead: CrmLead): Promise<void>;
}

type Fetch = typeof fetch;
const API = "https://api.hubapi.com";
/** HubSpot-defined association: note → contact. */
const NOTE_TO_CONTACT = 202;

function splitName(name: string): { firstname: string; lastname: string } {
  const parts = name.trim().split(/\s+/);
  return { firstname: parts[0] ?? "", lastname: parts.slice(1).join(" ") };
}

/** Plain-text note body (HubSpot accepts limited HTML; we escape and use <br>). */
export function noteBody(lead: CrmLead): string {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const lines = [
    `<strong>Website ${lead.kind === "quote" ? "quote request" : "enquiry"}</strong>`,
    `Service: ${esc(lead.service)}`,
    ...(lead.details ?? []).map((d) => `${esc(d.label)}: ${esc(d.value)}`),
    ...(lead.sourcePage ? [`Page: ${esc(lead.sourcePage)}`] : []),
    `Reference: ${esc(lead.reference)}`,
    "",
    esc(lead.message),
  ];
  return lines.join("<br>");
}

export function hubspotCrm(token: string, fetchFn: Fetch = fetch): Crm {
  const call = async (path: string, init: RequestInit) => {
    const res = await fetchFn(`${API}${path}`, {
      ...init,
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    });
    return res;
  };
  const fail = async (what: string, res: Response) => {
    throw new Error(`HubSpot ${what} ${res.status}: ${await res.text().catch(() => "")}`);
  };

  return {
    name: "hubspot",
    async pushLead(lead) {
      const properties = {
        email: lead.email,
        ...splitName(lead.name),
        ...(lead.phone ? { phone: lead.phone } : {}),
        ...(lead.company ? { company: lead.company } : {}),
        lifecyclestage: "lead",
      };

      // Create the contact; if it already exists (409), update it by email.
      let contactId: string;
      const created = await call("/crm/v3/objects/contacts", {
        method: "POST",
        body: JSON.stringify({ properties }),
      });
      if (created.ok) {
        contactId = ((await created.json()) as { id: string }).id;
      } else if (created.status === 409) {
        // Don't downgrade an existing customer's lifecycle stage.
        const { lifecyclestage: _stage, ...update } = properties;
        const updated = await call(
          `/crm/v3/objects/contacts/${encodeURIComponent(lead.email)}?idProperty=email`,
          { method: "PATCH", body: JSON.stringify({ properties: update }) },
        );
        if (!updated.ok) await fail("contact update", updated);
        contactId = ((await updated.json()) as { id: string }).id;
      } else {
        return fail("contact create", created);
      }

      const note = await call("/crm/v3/objects/notes", {
        method: "POST",
        body: JSON.stringify({
          properties: { hs_timestamp: new Date().toISOString(), hs_note_body: noteBody(lead) },
          associations: [
            {
              to: { id: contactId },
              types: [
                { associationCategory: "HUBSPOT_DEFINED", associationTypeId: NOTE_TO_CONTACT },
              ],
            },
          ],
        }),
      });
      if (!note.ok) await fail("note", note);
    },
  };
}

export function getCrm(env: Record<string, string | undefined> = process.env): Crm | null {
  if (env.HUBSPOT_ENABLED !== "true") return null;
  if (!env.HUBSPOT_ACCESS_TOKEN) {
    console.error("[crm] HUBSPOT_ENABLED=true but HUBSPOT_ACCESS_TOKEN is not set.");
    return null;
  }
  return hubspotCrm(env.HUBSPOT_ACCESS_TOKEN);
}
