import type { Metadata } from "next";
import { SITE } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { getContactEmail, getTelegramUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${SITE.name} for recruitment and community inquiries.`,
};

export default function ContactPage() {
  const telegramUrl = getTelegramUrl();
  const email = getContactEmail();

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Reach the ITQAN DEVELOPERS team."
        description="Use email or the official Telegram bot for registration help, eligibility questions, and first-selection updates."
      />
      <section className="bg-soft py-16 sm:py-20">
        <Container className="grid gap-8 md:grid-cols-2">
          <div className="border border-emerald/10 bg-white px-6 py-8">
            <h2 className="font-display text-xl font-semibold text-ink">
              Email
            </h2>
            <p className="mt-3 text-ink/70">
              Write to the community for formal inquiries.
            </p>
            <a
              href={`mailto:${email}`}
              className="mt-4 inline-block font-medium text-emerald hover:underline"
            >
              {email}
            </a>
          </div>

          <div className="border border-emerald/10 bg-white px-6 py-8">
            <h2 className="font-display text-xl font-semibold text-ink">
              Telegram bot
            </h2>
            <p className="mt-3 text-ink/70">
              Contact the team for registration help, eligibility questions,
              and recruitment updates.
            </p>
            {telegramUrl ? (
              <Button
                href={telegramUrl}
                className="mt-6"
                variant="secondary"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Telegram bot
              </Button>
            ) : (
              <p className="mt-6 text-sm text-ink/50">
                Telegram support will appear here once it is configured.
              </p>
            )}
          </div>

          <div className="border border-emerald/10 bg-white px-6 py-8 md:col-span-2">
            <h2 className="font-display text-xl font-semibold text-ink">
              Ready to apply?
            </h2>
            <p className="mt-3 text-ink/70">
              Submit the first-selection application, then track the result with
              your email and tracking code.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href="/apply" variant="secondary">
                Apply now
              </Button>
              <Button href="/status" variant="outline">
                Track application
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
