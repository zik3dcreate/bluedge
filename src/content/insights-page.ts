/** Copy for /insights, post pages, case study pages and the newsletter block. */

export const insightsHub = {
  meta: {
    title: "Insights",
    description:
      "Articles, case studies, whitepapers and news from Bluedge Systems' engineers on networks, security, cloud and managed services.",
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
  /** Until the newsletter provider is connected (prompt 17). Nothing is sent. */
  previewNotice:
    "Thanks! (Preview: sign-up is connected in a later build step, so nothing was sent.)",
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
