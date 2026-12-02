import { navServices } from "@/content/navigation";

/** Contact form copy. The schema lives in src/lib/validation/contact.ts. */
export const contactFormContent = {
  title: "Send us a message",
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
    service: { label: "What do you need help with?", placeholder: "Choose a service" },
    message: { label: "Message", placeholder: "Tell us about your environment and goals" },
    consent: {
      label: "I agree that Bluedge Systems may contact me about this enquiry.",
      privacyLink: "Privacy Policy",
    },
  },
  serviceOptions: [
    ...navServices.map((s) => ({ value: s.slug, label: s.name })),
    { value: "other", label: "Something else" },
  ],
  optional: "optional",
  submit: "Send message",
  submitting: "Sending…",
  /** Shown until the backend exists (prompt 15). Nothing is sent. */
  previewNotice:
    "Form preview: your message was validated but not sent. Sending is enabled in a later build step. Please call or WhatsApp us for now.",
  errors: {
    name: "Please enter your name.",
    email: "Please enter a valid email address.",
    phone: "Please enter a valid phone number.",
    service: "Please choose a service.",
    message: "Please add a short message (at least 20 characters).",
    consent: "Please confirm we may contact you.",
  },
};
