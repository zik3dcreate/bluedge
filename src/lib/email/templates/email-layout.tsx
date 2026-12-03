/**
 * Shared Bluedge email shell. Email clients need inline styles and raw
 * colours, so values come from src/config/tokens.ts (the mirror of the theme).
 * Web fonts are unreliable in email, so the font stacks fall back to system fonts.
 */
import {
  Body,
  Button,
  Container,
  Head,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import type { CSSProperties, ReactNode } from "react";
import { siteConfig } from "@/config/site";
import { colors } from "@/config/tokens";

export const font = {
  heading: "'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif",
  body: "Inter, 'Segoe UI', Arial, sans-serif",
};

export const styles = {
  text: { color: colors["navy-700"], fontSize: "16px", lineHeight: "1.6", margin: "0 0 16px" },
  muted: { color: colors["slate-600"], fontSize: "14px", lineHeight: "1.6", margin: "0 0 12px" },
  heading: {
    color: colors["navy-700"],
    fontFamily: font.heading,
    fontSize: "24px",
    fontWeight: 800,
    letterSpacing: "-0.02em",
    lineHeight: "1.2",
    margin: "0 0 16px",
  },
  label: {
    color: colors["slate-600"],
    fontSize: "12px",
    fontWeight: 600,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    margin: "0",
  },
  value: { color: colors["navy-700"], fontSize: "15px", lineHeight: "1.5", margin: "2px 0 12px" },
} satisfies Record<string, CSSProperties>;

export function EmailButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Button
      href={href}
      style={{
        backgroundColor: colors["accent-400"],
        borderRadius: "999px",
        color: colors["navy-900"],
        fontSize: "15px",
        fontWeight: 600,
        padding: "12px 24px",
        textDecoration: "none",
      }}
    >
      {children}
    </Button>
  );
}

/** Label/value rows (submission summary). Empty values are skipped. */
export function DetailRows({ rows }: { rows: { label: string; value?: string | null }[] }) {
  return (
    <Section
      style={{
        backgroundColor: colors["ice-50"],
        borderRadius: "12px",
        padding: "16px 20px 4px",
        margin: "0 0 20px",
      }}
    >
      {rows
        .filter((r) => r.value)
        .map((r) => (
          <div key={r.label}>
            <Text style={styles.label}>{r.label}</Text>
            <Text style={styles.value}>{r.value}</Text>
          </div>
        ))}
    </Section>
  );
}

export function EmailLayout({ preview, children }: { preview: string; children: ReactNode }) {
  return (
    <Html lang="en-GB">
      <Head />
      <Preview>{preview}</Preview>
      <Body
        style={{
          backgroundColor: colors["ice-50"],
          fontFamily: font.body,
          margin: 0,
          padding: "24px 0",
        }}
      >
        <Container
          style={{
            backgroundColor: colors.white,
            borderRadius: "20px",
            maxWidth: "600px",
            overflow: "hidden",
          }}
        >
          <Section
            style={{
              backgroundColor: colors["navy-900"],
              backgroundImage: `linear-gradient(135deg, ${colors["navy-900"]}, ${colors["navy-700"]})`,
              padding: "24px 32px",
            }}
          >
            <Text
              style={{
                color: colors.white,
                fontFamily: font.heading,
                fontSize: "22px",
                fontWeight: 800,
                letterSpacing: "-0.02em",
                margin: 0,
              }}
            >
              {siteConfig.name}
            </Text>
            <Text
              style={{
                color: colors["accent-400"],
                fontSize: "12px",
                fontWeight: 600,
                letterSpacing: "0.15em",
                margin: "4px 0 0",
                textTransform: "uppercase",
              }}
            >
              {siteConfig.brandLine}
            </Text>
          </Section>
          <Section style={{ padding: "32px" }}>{children}</Section>
          <Hr style={{ borderColor: colors["ice-50"], margin: 0 }} />
          <Section style={{ padding: "16px 32px 24px" }}>
            <Text style={{ ...styles.muted, fontSize: "12px", margin: 0 }}>
              {siteConfig.name} · {siteConfig.url.replace(/^https?:\/\//, "")}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
