/**
 * ⚠ PLACEHOLDER LEGAL TEXT: NOT LEGAL ADVICE.
 * Generic structure only. Must be written/reviewed by qualified legal counsel
 * (including Pakistani law, e.g. the Prevention of Electronic Crimes Act and
 * any applicable data-protection rules) before launch. Pages are noindex
 * until `reviewed` is set to true.
 */

export type LegalSection = { id: string; heading: string; paragraphs: string[] };

export type LegalDoc = {
  slug: "privacy-policy" | "terms-of-service";
  title: string;
  description: string;
  /** Set true only after legal sign-off; removes the banner and allows indexing. */
  reviewed: boolean;
  lastUpdated: string;
  intro: string;
  sections: LegalSection[];
};

export const legalReviewNotice = {
  title: "Placeholder: pending legal review",
  text: "This page contains placeholder text for layout purposes only. It is not Bluedge Systems' final policy and must be reviewed by legal counsel before the site goes live.",
};

export const legalLabels = {
  lastUpdated: "Last updated",
  onThisPage: "On this page",
  contactHeading: "Contact us",
  contactIntro: "Questions about this document can be sent to:",
};

export const privacyPolicy: LegalDoc = {
  slug: "privacy-policy",
  title: "Privacy Policy",
  description: "How Bluedge Systems collects, uses and protects personal information.",
  reviewed: false,
  lastUpdated: "TODO: date of legal sign-off",
  intro:
    '[Placeholder] This Privacy Policy explains how Bluedge Systems ("we", "us") collects, uses and protects personal information when you visit our website or contact us.',
  sections: [
    {
      id: "information-we-collect",
      heading: "Information we collect",
      paragraphs: [
        "[Placeholder] Information you give us, such as your name, work email, phone number, company and message when you submit a contact or quote form.",
        "[Placeholder] Technical information collected automatically, such as IP address, browser type, pages visited and referring site, through cookies and analytics tools.",
      ],
    },
    {
      id: "chat-assistant",
      heading: "AI chat assistant",
      paragraphs: [
        "[Placeholder] If you use the Bluedge Assistant chat, your messages are sent to Anthropic, which provides the AI model that writes the replies. We do not store the conversation. It stays in your browser only until you reload or leave the site.",
        '[Placeholder] Your IP address is used to limit how many messages can be sent, and Cloudflare Turnstile checks that you are not a bot. Please don\'t type sensitive information into the chat. A "Search this on Google" button, if shown, takes you to Google only when you choose it.',
      ],
    },
    {
      id: "how-we-use-information",
      heading: "How we use information",
      paragraphs: [
        "[Placeholder] To respond to enquiries, prepare proposals and provide services; to operate, secure and improve the website; and, with consent where required, to send updates about our services.",
      ],
    },
    {
      id: "cookies",
      heading: "Cookies and analytics",
      paragraphs: [
        "[Placeholder] We use essential cookies to run the site, including one that remembers your cookie choice for six months. With your consent we also use Google Analytics 4 to understand which pages and buttons help visitors (no advertising), and load embedded Google Maps and Calendly content, which set their own cookies. Without consent, maps and calendars load only when you click to show them.",
        "[Placeholder] You can change your choice at any time through “Cookie settings” in the footer. We also use an error-monitoring service (Sentry) that records technical details of errors, without cookies or personal data, to keep the site working. Our network provider, Cloudflare, also counts page views with its privacy-friendly Web Analytics, which uses no cookies and does not track you across sites.",
      ],
    },
    {
      id: "sharing",
      heading: "Sharing information",
      paragraphs: [
        "[Placeholder] We do not sell personal information. We share it only with service providers who process it on our behalf (for example email delivery and hosting), with vendors where needed to fulfil a request you made, or where required by law.",
      ],
    },
    {
      id: "retention-security",
      heading: "Retention and security",
      paragraphs: [
        "[Placeholder] We keep personal information only as long as needed for the purposes above and protect it with appropriate technical and organisational measures.",
      ],
    },
    {
      id: "your-rights",
      heading: "Your rights",
      paragraphs: [
        "[Placeholder] Subject to applicable law, you may ask to access, correct or delete your personal information, or object to certain processing, by contacting us using the details below.",
      ],
    },
    {
      id: "changes",
      heading: "Changes to this policy",
      paragraphs: [
        "[Placeholder] We may update this policy from time to time. The date at the top shows when it was last revised.",
      ],
    },
  ],
};

export const termsOfService: LegalDoc = {
  slug: "terms-of-service",
  title: "Terms of Service",
  description: "Terms that apply to the use of the Bluedge Systems website.",
  reviewed: false,
  lastUpdated: "TODO: date of legal sign-off",
  intro:
    "[Placeholder] These Terms of Service govern your use of the Bluedge Systems website. By using the site you agree to these terms. Separate agreements govern any services we provide to clients.",
  sections: [
    {
      id: "use-of-site",
      heading: "Use of the website",
      paragraphs: [
        "[Placeholder] You may use this website for lawful purposes only and must not attempt to disrupt, damage or gain unauthorised access to it or to any related systems.",
      ],
    },
    {
      id: "information-on-site",
      heading: "Information on this site",
      paragraphs: [
        "[Placeholder] Content is provided for general information and may change without notice. It does not form an offer or a contract; proposals and service terms are agreed separately in writing.",
      ],
    },
    {
      id: "intellectual-property",
      heading: "Intellectual property",
      paragraphs: [
        "[Placeholder] Website content and the Bluedge Systems name and logo belong to Bluedge Systems or its licensors. Vendor names and logos are trademarks of their respective owners and are used to indicate partnerships or compatibility.",
      ],
    },
    {
      id: "third-party-links",
      heading: "Third-party links",
      paragraphs: [
        "[Placeholder] Links to third-party websites are provided for convenience. We are not responsible for their content or privacy practices.",
      ],
    },
    {
      id: "liability",
      heading: "Limitation of liability",
      paragraphs: [
        "[Placeholder] To the extent permitted by law, Bluedge Systems is not liable for losses arising from use of, or inability to use, this website.",
      ],
    },
    {
      id: "governing-law",
      heading: "Governing law",
      paragraphs: [
        "[Placeholder] These terms are governed by the laws of Pakistan. TODO: legal counsel to confirm jurisdiction and venue.",
      ],
    },
    {
      id: "changes",
      heading: "Changes to these terms",
      paragraphs: [
        "[Placeholder] We may update these terms from time to time. Continued use of the site after changes means you accept the updated terms.",
      ],
    },
  ],
};
