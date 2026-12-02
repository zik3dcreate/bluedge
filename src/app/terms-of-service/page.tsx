import { LegalPage, legalMetadata } from "@/components/sections/legal-page";
import { termsOfService } from "@/content/legal";

export const metadata = legalMetadata(termsOfService);

export default function TermsOfServicePage() {
  return <LegalPage doc={termsOfService} />;
}
