import type { Metadata } from "next";
import { SITE } from "@/lib/constants";
import { ApplicationWizard } from "@/components/forms/ApplicationWizard";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { getContactEmail, getTelegramUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Apply",
  description: `First-selection application for ${SITE.name}.`,
};

export default function ApplyPage() {
  return (
    <>
      <PageHero
        eyebrow="First selection"
        title="Membership application"
        description="Submit your information for the first selection. ITQAN DEVELOPERS reviews Muslim ASTU students with development knowledge and project-building experience."
      />
      <section className="bg-soft py-16 sm:py-20">
        <Container className="max-w-3xl">
          <ApplicationWizard
            contactEmail={getContactEmail()}
            telegramUrl={getTelegramUrl()}
          />
        </Container>
      </section>
    </>
  );
}
