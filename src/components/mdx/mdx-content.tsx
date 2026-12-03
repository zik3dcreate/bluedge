import { MDXRemote } from "next-mdx-remote/rsc";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { mdxComponents } from "./mdx-components";

/**
 * Renders a post's MDX body on the server. GFM adds tables; rehype-slug adds
 * heading ids that match extractToc() (both use github-slugger). Invalid MDX
 * fails the static build, so broken posts never ship.
 */
export function MdxContent({ source }: { source: string }) {
  return (
    <MDXRemote
      source={source}
      components={mdxComponents}
      options={{
        mdxOptions: { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeSlug] },
        // Frontmatter is parsed separately by gray-matter in the content loader.
        parseFrontmatter: false,
      }}
    />
  );
}
