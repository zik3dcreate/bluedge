import { Section, Text } from "@react-email/components";
import { emailCopy } from "@/content/emails";
import { DetailRows, EmailButton, EmailLayout, styles } from "./email-layout";

export type TeamNotificationProps = {
  heading: string;
  rows: { label: string; value?: string | null }[];
  messageLabel?: string;
  message?: string | null;
  actions?: { label: string; href: string }[];
};

/** Internal notification to the team inbox for a new submission. */
export function TeamNotificationEmail({
  heading,
  rows,
  messageLabel,
  message,
  actions = [],
}: TeamNotificationProps) {
  return (
    <EmailLayout preview={heading}>
      <Text style={styles.heading}>{heading}</Text>
      <Text style={styles.muted}>{emailCopy.team.intro}</Text>
      <DetailRows rows={rows} />
      {message && (
        <>
          <Text style={styles.label}>{messageLabel}</Text>
          <Text style={{ ...styles.text, whiteSpace: "pre-wrap" }}>{message}</Text>
        </>
      )}
      {actions.map((a) => (
        <Section key={a.href} style={{ margin: "8px 0 0" }}>
          <EmailButton href={a.href}>{a.label}</EmailButton>
        </Section>
      ))}
    </EmailLayout>
  );
}
