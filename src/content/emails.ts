/** Copy for transactional emails (team notifications, auto-replies, newsletter confirmation). */
export const emailCopy = {
  team: {
    lead: {
      subject: (name: string, service: string) => `New enquiry: ${name} (${service})`,
      heading: "New contact enquiry",
    },
    quote: {
      subject: (name: string, company: string) => `New quote request: ${company} (${name})`,
      heading: "New quote request",
    },
    application: {
      subject: (name: string, job: string) => `New application: ${name} for ${job}`,
      heading: "New job application",
    },
    intro: "Submitted through the website. Reply to this email to answer the sender directly.",
    messageLabel: "Message",
    coverNoteLabel: "Cover note",
    openAdmin: "Open in admin",
    downloadCv: "Download CV (admin sign-in required)",
    labels: {
      name: "Name",
      email: "Email",
      phone: "Phone",
      company: "Company",
      service: "Service",
      product: "Product or solution",
      quantity: "Quantity or scope",
      budget: "Budget range",
      timeline: "Timeline",
      job: "Role",
      linkedin: "LinkedIn",
      cv: "CV",
      sourcePage: "Source page",
      campaign: "Campaign (UTM)",
      reference: "Reference",
    },
    empty: "Not given",
  },
  autoReply: {
    greeting: (name: string) => `Hi ${name},`,
    lead: {
      subject: "We've received your message",
      preview: "Thanks for contacting Bluedge Systems.",
      // TODO: confirm the response-time promise with the team.
      body: "Thanks for contacting Bluedge Systems. An engineer will read your message and reply within one business day.",
    },
    quote: {
      subject: "We've received your quote request",
      preview: "Your quote request is with our solutions team.",
      body: "Thanks for your quote request. Our solutions team will review your requirements and come back to you within two business days, usually with a few questions to firm up scope.",
    },
    application: {
      subject: (job: string) => `Application received: ${job}`,
      preview: "Thanks for applying to Bluedge Systems.",
      body: "Thanks for applying. Our hiring team reviews every application and will contact you if your profile matches the role. We keep your CV only for this recruitment process.",
    },
    summaryTitle: "What you sent us",
    addMore: "If you need to add anything, just reply to this email.",
    signOff: "The Bluedge Systems team",
  },
  newsletter: {
    subject: "Confirm your Bluedge Insights subscription",
    preview: "One click to confirm your subscription.",
    heading: "Confirm your subscription",
    body: "Please confirm that you'd like to receive Bluedge Insights: occasional articles, whitepapers and news on infrastructure, security and cloud.",
    action: "Confirm subscription",
    ignore: "If you didn't sign up, ignore this email and you won't hear from us.",
  },
  footer: {
    sentBy: "Sent by the Bluedge Systems website.",
  },
};
