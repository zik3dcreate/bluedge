/**
 * Build-time content check. Runs automatically before `npm run build`
 * (the "prebuild" script) and fails the build on any invalid content:
 * schema errors, broken references, duplicate slugs, missing FAQ answers.
 *
 * Run manually: npm run content:check
 */
import { validateContent } from "../src/content/load";

const { content, issues } = validateContent();

if (issues.length) {
  console.error(`\n✗ Content validation failed with ${issues.length} issue(s):\n`);
  for (const issue of issues) console.error(`  - ${issue}`);
  console.error("\nFix the content above (src/content) and rebuild.\n");
  process.exit(1);
}

const counts = Object.entries(content)
  .map(([k, v]) => `${k}: ${(v as unknown[]).length}`)
  .join(", ");
const drafts = Object.values(content)
  .flat()
  .filter((x) => (x as { draft?: boolean }).draft).length;
const todos = Object.values(content)
  .flat()
  .reduce((n, x) => n + ((x as { todo?: string[] }).todo?.length ?? 0), 0);

console.log(`✓ Content valid. ${counts}`);
console.log(`  ${drafts} draft item(s), ${todos} TODO note(s) to resolve before launch.`);
