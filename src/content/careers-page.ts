/** Copy for /careers, /careers/[slug] and the application form. Roles live in data/people.ts. */

export const careersPage = {
  meta: {
    title: "Careers",
    description:
      "Join Bluedge Systems: engineering roles in networking, security operations, cloud and software, with real projects, certifications and a team that supports you.",
  },
  breadcrumb: "Careers",
  eyebrow: "Careers",
  titleBefore: "Engineers who'd rather",
  titleHighlight: "solve",
  titleAfter: "the problem",
  lead: "Work on infrastructure that hospitals, banks and public services depend on, with people who share what they know and back each other up at 3 a.m.",
  heroImage: "careers-hero" as const,
  cultureEyebrow: "Why work with us",
  cultureTitleBefore: "A team that helps you",
  cultureTitleHighlight: "grow",
  culture: [
    {
      title: "Real responsibility",
      text: "You'll design, deploy and support systems for real clients, not just watch from the side.",
    },
    {
      title: "Learning built in",
      text: "Time and budget for vendor certifications, labs to practise in, and seniors who review your work.",
    },
    {
      title: "Engineers first",
      text: "Decisions are made by the people who do the work. Good ideas win, whoever has them.",
    },
  ],
  benefitsTitle: "Benefits",
  /** ⚠ TODO: confirm every benefit with HR before publishing. */
  benefits: [
    "Paid vendor certifications and exam fees",
    "Health insurance for you and your family",
    "Annual performance and salary reviews",
    "Laptop and lab equipment",
    "On-call and shift allowances",
    "Flexible hours for non-shift roles",
  ],
  benefitsNote: "Benefits are being confirmed and may vary by role.",
  rolesEyebrow: "Open roles",
  rolesTitleBefore: "Current",
  rolesTitleHighlight: "opportunities",
  filterLabel: "Filter roles by department",
  allDepartments: "All",
  /** {shown}/{total} placeholders filled in the client. */
  resultsAll: "{total} open roles",
  resultsSome: "{shown} of {total} open roles",
  noRoles: "No open roles in this department right now.",
  posted: "Posted",
  viewRole: "View role",
  generalTitle: "Don't see a role that fits?",
  generalText:
    "We're always glad to hear from good engineers. Send us your CV and tell us what you'd like to work on.",
  generalCta: "Send a general application",
  generalRole: "General application",
  generalFormTitle: "General application",
};

export const jobTemplate = {
  breadcrumb: "Careers",
  apply: "Apply now",
  summary: "About the role",
  responsibilities: "What you'll do",
  requirements: "What we're looking for",
  niceToHave: "Nice to have",
  benefits: "What we offer",
  facts: {
    department: "Department",
    location: "Location",
    type: "Type",
    experience: "Experience",
    posted: "Posted",
  },
  typeLabels: {
    "full-time": "Full-time",
    "part-time": "Part-time",
    contract: "Contract",
    internship: "Internship",
  } as const,
  formTitle: (title: string) => `Apply for ${title}`,
  formLead: "Fill in the form and attach your CV. We reply to every application.",
};

export const applicationFormContent = {
  fields: {
    name: { label: "Full name", autoComplete: "name" },
    email: { label: "Email", autoComplete: "email" },
    phone: { label: "Phone", autoComplete: "tel", placeholder: "+92 …" },
    linkedin: { label: "LinkedIn profile", placeholder: "https://www.linkedin.com/in/…" },
    message: {
      label: "Why this role?",
      placeholder: "A few lines about you and what you'd like to work on",
    },
    cv: { label: "CV", hint: "PDF or DOCX, up to 5 MB" },
    consent: {
      label: "I agree that Bluedge Systems may store my application to assess it.",
      privacyLink: "Privacy Policy",
    },
  },
  optional: "optional",
  submit: "Submit application",
  submitting: "Submitting…",
  selected: "Selected file:",
  success: {
    title: "Application received",
    body: "Thanks for applying. We have emailed you a confirmation, and our hiring team will be in touch if your profile matches the role.",
  },
  uploading: "Uploading CV…",
  errors: {
    name: "Please enter your name.",
    email: "Please enter a valid email address.",
    phone: "Please enter a valid phone number.",
    linkedin: "Please enter a LinkedIn profile URL (https://www.linkedin.com/…).",
    cvRequired: "Please attach your CV.",
    cvType: "Your CV must be a PDF or DOCX file.",
    cvSize: "Your CV must be 5 MB or smaller.",
    role: "This role is no longer open. Please refresh the page.",
    consent: "Please confirm we may store your application.",
  },
};
