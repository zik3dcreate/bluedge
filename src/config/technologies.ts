/**
 * Software technologies shown in the homepage tech-stack grid ("Software"
 * filter). These are tools Bluedge builds with, not partnerships.
 * Logos in /public/images/tech/ are text wordmark PLACEHOLDERS: replace
 * with official logo files per each project's brand guidelines.
 * TODO: confirm the actual stack with the software team.
 */
export type Technology = { name: string; slug: string; logo: string };

const tech = (name: string, slug: string): Technology => ({
  name,
  slug,
  logo: `/images/tech/${slug}.svg`,
});

export const technologies: Technology[] = [
  tech("React", "react"),
  tech("Next.js", "nextjs"),
  tech("Node.js", "nodejs"),
  tech("Python", "python"),
  tech("Flutter", "flutter"),
  tech("PostgreSQL", "postgresql"),
];
