import { LegalPage, legalMetadata } from "@/components/sections/legal-page";
import { privacyPolicy } from "@/content/legal";

export const metadata = legalMetadata(privacyPolicy);

export default function PrivacyPolicyPage() {
  return <LegalPage doc={privacyPolicy} />;
}
