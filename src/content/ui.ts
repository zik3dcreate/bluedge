/** Shared UI microcopy used by components (labels, aria text). */
export const uiCopy = {
  learnMore: "Learn more",
  explore: "Explore",
  readCaseStudy: "Read case study",
  requestQuote: "Request quote",
  previous: "Previous",
  next: "Next",
  goToSlide: (n: number) => `Go to slide ${n}`,
  slideOf: (n: number, total: number) => `${n} of ${total}`,
  breadcrumb: "Breadcrumb",
  home: "Home",
  linkedinProfile: (name: string) => `${name} on LinkedIn`,
  /** Logo alt text = the brand name (the image is the name). */
  logoAlt: (name: string) => name,
  filterBy: "Filter by",
  step: (n: number) => `Step ${n}: `,
  skipToContent: "Skip to content",
  mainNav: "Main",
  mobileNav: "Menu",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  close: "Close",
  call: "Call us",
  whatsapp: "WhatsApp",
  whatsappChat: "Chat with us on WhatsApp",
  /** Landmark around the floating WhatsApp button. */
  quickContact: "Quick contact",
  /** Name of the keyboard-scrollable wrapper around wide tables in posts. */
  scrollableTable: "Table (scroll sideways to see all columns)",
  /** Pre-filled WhatsApp message; the page URL tells the team what the visitor was reading. */
  whatsappMessage: (pageUrl: string) =>
    `Hello Bluedge, I'd like to talk to an engineer. I was looking at: ${pageUrl}`,
  homeLink: (name: string) => `${name} home`,
} as const;
