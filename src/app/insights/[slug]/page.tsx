import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clock, FileDown } from "lucide-react";
import { InsightCard } from "@/components/cards/insight-card";
import { MdxContent } from "@/components/mdx/mdx-content";
import { CtaPanel } from "@/components/sections/home/cta-panel";
import { ShareButtons } from "@/components/sections/insights/share-buttons";
import { TocCollapsible, TocSidebar } from "@/components/sections/insights/table-of-contents";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd } from "@/components/ui/json-ld";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { images } from "@/config/images";
import { siteConfig } from "@/config/site";
import { insightsHub, postTemplate as t } from "@/content/insights-page";
import { LOGO } from "@/components/layout/logo";
import { getPostBySlug, getPosts, getTeamMemberBySlug } from "@/lib/content";
import {
  buildInsightItems,
  CATEGORY_LABELS,
  extractToc,
  formatDate,
  insightsCategoryHref,
  postHref,
  relatedPosts,
} from "@/lib/insights";

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};
  const author = await getTeamMemberBySlug(post.author);
  const img = images[post.image].desktop;
  const url = postHref(post.slug);
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url,
      publishedTime: post.date,
      authors: author ? [author.name] : undefined,
      tags: post.tags,
      images: [{ url: img.src, width: img.width, height: img.height, alt: post.title }],
    },
    twitter: { card: "summary_large_image", images: [img.src] },
  };
}

export default async function PostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const [author, all] = await Promise.all([getTeamMemberBySlug(post.author), getPosts()]);
  const toc = extractToc(post.body);
  const related = buildInsightItems(relatedPosts(post, all), []);
  const absoluteUrl = new URL(postHref(post.slug), siteConfig.url).toString();
  const cover = images[post.image];

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": post.type === "blog" ? "BlogPosting" : "Article",
    headline: post.title,
    description: post.excerpt,
    image: [cover.desktop.src],
    datePublished: post.date,
    dateModified: post.date,
    author: author
      ? { "@type": author.group === "team" ? "Organization" : "Person", name: author.name }
      : { "@type": "Organization", name: siteConfig.name },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: { "@type": "ImageObject", url: new URL(LOGO.color, siteConfig.url).toString() },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl },
    keywords: post.tags.join(", "),
  };

  return (
    <>
      <JsonLd data={articleJsonLd} />

      {/* Header */}
      <Section variant="ice" className="pt-10 pb-0 lg:pt-14 lg:pb-0">
        <div className="mx-auto max-w-4xl">
          <Breadcrumbs
            items={[
              { label: insightsHub.breadcrumb, href: "/insights" },
              { label: CATEGORY_LABELS[post.type], href: insightsCategoryHref(post.type) },
              { label: post.title },
            ]}
            className="mb-8"
          />
          <Badge className="mb-4">{CATEGORY_LABELS[post.type]}</Badge>
          <h1 className="text-h1">{post.title}</h1>
          <p className="mt-4 text-lead text-slate-600">{post.excerpt}</p>
          <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
            {author && (
              <span>
                {t.byline} <span className="font-semibold text-navy-700">{author.name}</span>
              </span>
            )}
            <span aria-hidden>·</span>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock aria-hidden className="size-3.5" />
              {t.minRead(post.readingMinutes)}
            </span>
          </p>
          <ResponsiveImage
            slot={post.image}
            usage="hero"
            className="mt-10 -mb-16 rounded-card shadow-card lg:-mb-24"
          />
        </div>
      </Section>

      {/* Body */}
      <Section variant="white" className="pt-24 lg:pt-36">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <div className="min-w-0">
            <div className="mb-8 lg:hidden">
              <TocCollapsible items={toc} title={t.tocTitle} />
            </div>
            <article className="max-w-3xl">
              <MdxContent source={post.body} />
            </article>
            {post.downloadUrl && (
              <a
                href={post.downloadUrl}
                download
                className="mt-8 inline-flex h-12 items-center gap-2 rounded-button bg-accent-400 px-6 text-sm font-semibold text-navy-900 hover:bg-brand-500"
              >
                <FileDown aria-hidden className="size-4" />
                {t.downloadWhitepaper}
              </a>
            )}
            <div className="mt-12 border-t pt-8">
              <ShareButtons
                url={absoluteUrl}
                title={post.title}
                copy={{
                  title: t.shareTitle,
                  shareOn: {
                    linkedin: t.shareOn("LinkedIn"),
                    x: t.shareOn("X"),
                    facebook: t.shareOn("Facebook"),
                    whatsapp: t.shareOn("WhatsApp"),
                  },
                  copyLink: t.copyLink,
                  copied: t.copied,
                }}
              />
            </div>
          </div>
          <aside className="hidden lg:block">
            <TocSidebar items={toc} title={t.tocTitle} />
          </aside>
        </div>
      </Section>

      {related.length > 0 && (
        <Section variant="ice" aria-labelledby="related-title">
          <SectionHeading
            id="related-title"
            title={<TwoTone before={t.relatedTitleBefore} highlight={t.relatedTitleHighlight} />}
            className="mb-10"
          />
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {related.map((i) => (
              <li key={i.key}>
                <InsightCard
                  item={i}
                  minRead={t.minRead(i.readingMinutes)}
                  readMore={insightsHub.readMore}
                />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <CtaPanel />
    </>
  );
}
