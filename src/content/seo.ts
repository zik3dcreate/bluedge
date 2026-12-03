/**
 * Sentences used to complete meta descriptions (140–160 characters) for
 * items whose own summary is shorter. The item's summary always comes first,
 * so every description stays specific to its page. An item's `seoDescription`
 * field, when set, is used instead.
 */
export const seoFillers = {
  service: (title: string) => [
    `${title} from Bluedge Systems in Pakistan.`,
    "Design, deployment and 24/7 support.",
    "Talk to an engineer.",
  ],
  product: (ctx: { brand?: string; category: string }) => [
    ctx.brand
      ? `${ctx.brand} ${ctx.category.toLowerCase()} supplied and supported by Bluedge Systems.`
      : `${ctx.category} supplied and supported by Bluedge Systems.`,
    "Specs, datasheet and quotes.",
    "Local installation and warranty support.",
    "Request a quote.",
  ],
  industry: (name: string) => [
    `IT for ${name} from Bluedge Systems.`,
    "Networks, security and cloud built around your sector.",
    "See case studies.",
    "Talk to an engineer.",
  ],
  post: (ctx: { typeLabel: string; minutes: number }) => [
    `A ${ctx.typeLabel.toLowerCase()} from Bluedge Systems engineers.`,
    `${ctx.minutes}-minute read.`,
    "Practical advice for IT teams.",
  ],
  caseStudy: (industry: string) => [
    `${industry} case study by Bluedge Systems.`,
    "Challenge, solution and results.",
    "Download the PDF.",
  ],
  job: (ctx: { title: string; location: string }) => [
    `${ctx.title} role at Bluedge Systems, ${ctx.location}.`,
    "Apply online with your CV.",
    "Full details inside.",
  ],
};
