import { navServices } from "@/content/navigation";

/** Contact / quote form copy. The schema lives in src/lib/validation/contact.ts. */
export const contactFormContent = {
  title: "Send us a message",
  quoteTitle: "Request a quote",
  fields: {
    name: { label: "Full name", placeholder: "Your name", autoComplete: "name" },
    email: { label: "Work email", placeholder: "you@company.com", autoComplete: "email" },
    phone: { label: "Phone", placeholder: "+92 …", autoComplete: "tel", optional: true },
    company: {
      label: "Company",
      placeholder: "Company name",
      autoComplete: "organization",
      optional: true,
    },
    service: { label: "Service of interest", placeholder: "Choose a service" },
    message: { label: "Message", placeholder: "Tell us about your environment and goals" },
    quoteMessage: {
      label: "Requirements",
      placeholder: "Sites, users, existing equipment, anything we should know",
    },
    product: {
      label: "Product or solution",
      placeholder: "e.g. 2 × firewalls, campus Wi-Fi refresh, managed SOC",
    },
    scope: { label: "Quantity or scope", placeholder: "e.g. 3 sites, 250 users, 40 access points" },
    budget: { label: "Budget range", placeholder: "Choose a range" },
    timeline: { label: "Timeline", placeholder: "When do you need it?" },
    consent: {
      label: "I agree that Bluedge Systems may contact me about this enquiry.",
      privacyLink: "Privacy Policy",
    },
  },
  serviceOptions: [
    ...navServices.map((s) => ({ value: s.slug, label: s.name })),
    { value: "other", label: "Something else" },
  ],
  /** TODO: confirm ranges with sales (PKR). */
  budgetOptions: [
    { value: "under-1m", label: "Under PKR 1 million" },
    { value: "1m-5m", label: "PKR 1–5 million" },
    { value: "5m-20m", label: "PKR 5–20 million" },
    { value: "over-20m", label: "Over PKR 20 million" },
    { value: "not-sure", label: "Not sure yet" },
  ],
  timelineOptions: [
    { value: "asap", label: "As soon as possible" },
    { value: "1-3-months", label: "Within 1–3 months" },
    { value: "3-6-months", label: "Within 3–6 months" },
    { value: "6-plus-months", label: "6 months or more" },
    { value: "planning", label: "Just planning" },
  ],
  optional: "optional",
  submit: "Send message",
  quoteSubmit: "Request quote",
  submitting: "Sending…",
  success: {
    title: "Message sent",
    body: "Thanks for getting in touch. We have emailed you a copy, and an engineer will reply within one business day.",
  },
  quoteSuccess: {
    title: "Quote request sent",
    body: "Thanks. We have emailed you a copy, and our solutions team will come back to you within two business days.",
  },
  errors: {
    name: "Please enter your name.",
    email: "Please enter a valid email address.",
    phone: "Please enter a valid phone number.",
    company: "Please enter your company name.",
    service: "Please choose a service.",
    message: "Please add a short message (at least 20 characters).",
    product: "Please tell us what you need a quote for.",
    budget: "Please choose a budget range.",
    timeline: "Please choose a timeline.",
    consent: "Please confirm we may contact you.",
  },
};
