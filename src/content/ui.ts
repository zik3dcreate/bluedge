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
  logoAlt: (name: string) => `${name} logo`,
  filterBy: "Filter by",
  step: (n: number) => `Step ${n}: `,
} as const;
