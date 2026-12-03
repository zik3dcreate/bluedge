import { Section, Text } from "@react-email/components";
import { emailCopy } from "@/content/emails";
import { DetailRows, EmailButton, EmailLayout, styles } from "./email-layout";

export type CustomerEmailProps = {
  preview: string;
  heading?: string;
  greeting?: string;
  body: string;
  summary?: { label: string; value?: string | null }[];
  action?: { label: string; href: string };
  footnote?: string;
  signOff?: boolean;
};

/** Emails to the person who filled in a form: auto-replies and the newsletter confirmation. */
export function CustomerEmail({
  preview,
  heading,
  greeting,
  body,
  summary,
  action,
  footnote,
  signOff = true,
}: CustomerEmailProps) {
  const c = emailCopy.autoReply;
  return (
    <EmailLayout preview={preview}>
      {heading && <Text style={styles.heading}>{heading}</Text>}
      {greeting && <Text style={styles.text}>{greeting}</Text>}
      <Text style={styles.text}>{body}</Text>
      {action && (
        <Section style={{ margin: "8px 0 24px" }}>
          <EmailButton href={action.href}>{action.label}</EmailButton>
        </Section>
      )}
      {summary && summary.length > 0 && (
        <>
          <Text style={{ ...styles.label, margin: "8px 0 8px" }}>{c.summaryTitle}</Text>
          <DetailRows rows={summary} />
        </>
      )}
      {footnote && <Text style={styles.muted}>{footnote}</Text>}
      {signOff && <Text style={{ ...styles.text, fontWeight: 600 }}>{c.signOff}</Text>}
    </EmailLayout>
  );
}
