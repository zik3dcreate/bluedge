"use client";

import { useSearchParams } from "next/navigation";
import { ContactForm } from "@/components/forms/contact-form";
import { Tabs } from "@/components/ui/tabs";

type ContactTabsProps = {
  labels: { tabs: string; enquiry: string; quote: string };
};

/**
 * Enquiry / quote tabs on /contact. Reads ?service= (pre-selects "Service of
 * interest") and ?tab=quote (opens the quote tab), so links from service and
 * product pages land on the right form.
 */
export function ContactTabs({ labels }: ContactTabsProps) {
  const params = useSearchParams();
  const service = params.get("service") ?? "";
  const tab = params.get("tab") === "quote" ? "quote" : "enquiry";

  return (
    <Tabs
      label={labels.tabs}
      defaultValue={tab}
      items={[
        {
          value: "enquiry",
          label: labels.enquiry,
          content: (
            <ContactForm
              kind="enquiry"
              idPrefix="contact-enquiry"
              defaultService={service}
              headingLevel="h2"
            />
          ),
        },
        {
          value: "quote",
          label: labels.quote,
          content: (
            <ContactForm
              kind="quote"
              idPrefix="contact-quote"
              defaultService={service}
              headingLevel="h2"
            />
          ),
        },
      ]}
    />
  );
}
