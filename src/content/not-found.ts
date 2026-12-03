/** Copy for the 404 page (src/app/not-found.tsx). */
export const notFoundContent = {
  meta: { title: "Page not found" },
  eyebrow: "Error 404",
  titleBefore: "We can't find",
  titleHighlight: "that page",
  lead: "The link may be broken or the page may have moved. Try one of these instead, or get in touch and we'll point you in the right direction.",
  homeCta: "Back to home",
  contactCta: "Contact us",
  linksTitle: "Popular pages",
  links: [
    {
      label: "Services",
      href: "/services",
      text: "Network, security, cloud, managed services and more",
    },
    { label: "Products", href: "/products", text: "Hardware and software from leading vendors" },
    {
      label: "Managed Services (NOC/SOC)",
      href: "/services/managed-services",
      text: "24/7 monitoring and response",
    },
  ],
};

/** Copy for src/app/global-error.tsx (shown only if the whole layout fails). */
export const globalErrorContent = {
  title: "Something went wrong",
  text: "Sorry, this page couldn't load. Please try again. If it keeps happening, call or email us and we'll help directly.",
  retry: "Try again",
};

/** Copy for src/app/error.tsx (a page failed to render; the header and footer still work). */
export const errorPageContent = {
  eyebrow: "Something went wrong",
  titleBefore: "This page hit a",
  titleHighlight: "problem",
  lead: "Sorry, part of this page couldn't load. Please try again. If it keeps happening, call, WhatsApp or email us and an engineer will help directly.",
  retry: "Try again",
  homeCta: "Back to home",
  reference: "Reference",
};
