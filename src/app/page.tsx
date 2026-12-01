import { contactLinks, formatAddress, siteConfig } from "@/config/site";

// Temporary placeholder; the real homepage is built in prompts 7–8.
export default function HomePage() {
  const { contact } = siteConfig;

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center gap-6 px-6 py-16">
      <p className="text-sm font-semibold tracking-widest text-muted-foreground uppercase">
        {siteConfig.name}
      </p>
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{siteConfig.brandLine}</h1>
      <p className="text-lg text-muted-foreground">{siteConfig.description}</p>
      <ul className="space-y-1 text-sm">
        <li>
          <a href={contactLinks.tel} className="underline">
            {contact.phoneDisplay}
          </a>
        </li>
        <li>
          <a href={contactLinks.mailto} className="underline">
            {contact.email}
          </a>
        </li>
        <li>{formatAddress()}</li>
        <li>{contact.hours}</li>
      </ul>
    </main>
  );
}
