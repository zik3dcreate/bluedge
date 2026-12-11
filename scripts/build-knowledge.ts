/**
 * Writes src/lib/chatbot/knowledge.json: the text of every public page, for the
 * chat assistant. Runs before `dev` and `build`. Reads the same content API as
 * the site (Sanity when configured, else the local files).
 *
 * Preloads scripts/stub-server-only.cjs (see package.json) so `server-only` imports.
 */
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function main() {
  const api = await import("../src/lib/content");
  const { page } = await import("../src/lib/chatbot/knowledge");
  const { formatAddress, siteConfig } = await import("../src/config/site");
  const { homeHero, homeServices, homeProcess, homeIndustries } =
    await import("../src/content/home");
  const { aboutPage } = await import("../src/content/about-page");
  const { partnersPage } = await import("../src/content/partners-page");
  const { careersPage } = await import("../src/content/careers-page");
  const { insightsHub } = await import("../src/content/insights-page");
  const { contactPage } = await import("../src/content/contact-page");
  const { servicesHub } = await import("../src/content/services-page");
  const { privacyPolicy, termsOfService } = await import("../src/content/legal");

  const [services, industries, categories, products, partners, posts, jobs, faqs, { contact }] =
    await Promise.all([
      api.getServices(),
      api.getIndustries(),
      api.getProductCategories(),
      api.getProducts(),
      api.getPartners(),
      api.getPosts(),
      api.getJobs(),
      api.getFaqs(),
      api.getSiteSettings(),
    ]);

  const contactText = [
    `Address: ${formatAddress(contact)}`,
    `Phone: ${contact.phoneDisplay}`,
    `Email: ${contact.email}`,
    `Office hours: ${contact.hours}`,
  ];
  const legalNote = "This is a draft that is still awaiting legal review.";

  const pages = [
    page("Home", "/", siteConfig.description, homeHero, homeServices, homeProcess, homeIndustries),
    page("About Bluedge", "/about", aboutPage, faqs),
    page(
      "Partners",
      "/partners",
      partnersPage,
      partners.map((p) => `${p.name}: ${p.intro}`),
    ),
    page("Careers", "/careers", careersPage, jobs),
    page(
      "Insights",
      "/insights",
      insightsHub,
      posts.map((p) => `${p.title}: ${p.excerpt}`),
    ),
    page("Contact", "/contact", contactPage, contactText),
    page(
      "Services",
      "/services",
      servicesHub,
      services.map((s) => s.title),
    ),
    ...services.map((s) => page(s.title, `/services/${s.slug}`, s)),
    ...industries.map((i) => page(i.name, `/industries/${i.slug}`, i)),
    page(
      "Products",
      "/products",
      categories.map((c) => c.name),
      products.map((p) => `${p.name} (/products/${p.slug})`),
    ),
    page("Privacy Policy", "/privacy-policy", legalNote, privacyPolicy),
    page("Terms of Service", "/terms-of-service", legalNote, termsOfService),
  ].filter((p) => p.content);

  const json = JSON.stringify(pages);
  await writeFile(path.join(process.cwd(), "src", "lib", "chatbot", "knowledge.json"), json);
  console.log(`✓ Knowledge base: ${pages.length} pages, ${Math.round(json.length / 1024)} kB`);
}

main().catch((err) => {
  console.error("✗ Could not build the knowledge base", err);
  process.exit(1);
});
