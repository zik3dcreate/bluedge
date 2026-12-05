/** Copy for /insights, post pages, case study pages and the newsletter block. */

export const insightsHub = {
  meta: {
    title: "Insights",
    description:
      "Articles, case studies, whitepapers and news from Bluedge Systems' engineers on networks, security, cloud and managed services. Practical and vendor-neutral.",
  },
  breadcrumb: "Insights",
  eyebrow: "Insights",
  titleBefore: "Insights from",
  titleHighlight: "real-world",
  titleAfter: "deployments",
  lead: "Practical advice, project results and news from the engineers who design, deploy and support infrastructure every day.",
  featuredLabel: "Featured",
  readMore: "Read more",
  filterLabel: "Filter insights by category",
  allLabel: "All",
  /** {shown}/{total} placeholders, filled in the client. */
  resultsAll: "Showing all {total} items",
  resultsSome: "Showing {shown} of {total} items",
  empty: "Nothing here yet. Check back soon or choose another category.",
  pagination: {
    label: "Insights pages",
    previous: "Previous",
    next: "Next",
    page: "Page {n}",
  },
};

export const newsletterContent = {
  eyebrow: "Newsletter",
  title: "Bluedge Insights, once a month",
  lead: "Practical security and infrastructure advice from our engineers. No spam; unsubscribe any time.",
  label: "Work email",
  placeholder: "you@company.com",
  submit: "Subscribe",
  error: "Please enter a valid email address.",
  submitting: "Subscribing…",
  success: "Almost done: check your inbox and click the link to confirm your subscription.",
  rateLimited: "Too many attempts. Please wait 10 minutes and try again.",
  serverError: "Something went wrong and you weren't subscribed. Please try again in a moment.",
  emailError:
    "We couldn't send your confirmation email, so you aren't subscribed yet. Please try again later.",
};

/** /newsletter/confirm (the link in the confirmation email). */
export const newsletterConfirmContent = {
  meta: { title: "Confirm subscription" },
  eyebrow: "Newsletter",
  confirmed: {
    titleBefore: "You're",
    titleHighlight: "subscribed",
    lead: "Thanks for confirming. The next issue of Bluedge Insights will land in your inbox.",
  },
  invalid: {
    titleBefore: "Link",
    titleHighlight: "expired",
    lead: "This confirmation link is invalid or has already been used. If you're not subscribed yet, sign up again from the Insights page.",
  },
  cta: "Browse insights",
};

export const postTemplate = {
  byline: "By",
  minRead: (n: number) => `${n} min read`,
  tocTitle: "On this page",
  shareTitle: "Share",
  shareOn: (network: string) => `Share on ${network}`,
  copyLink: "Copy link",
  copied: "Link copied",
  relatedTitleBefore: "Related",
  relatedTitleHighlight: "insights",
  downloadWhitepaper: "Download whitepaper (PDF)",
};

export const caseStudyTemplate = {
  eyebrow: "Case study",
  client: "Client",
  industry: "Industry",
  services: "Services",
  challenge: "The challenge",
  solution: "Our solution",
  vendors: "Technology used",
  resultsBefore: "The",
  resultsHighlight: "results",
  resultsNote: "Illustrative figures until the client approves publication.",
  download: "Download PDF",
  downloadNote: "Placeholder PDF until the designed case study is ready.",
  next: "Next case study",
  all: "All case studies",
};
