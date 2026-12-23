import type { Metadata } from "next";
import { SITE } from "@/lib/constants";
import { StatusTracker } from "@/components/forms/StatusTracker";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { getContactEmail, getTelegramUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Track Application",
  description: `Secure application status tracking for ${SITE.name}.`,
};

export default function StatusPage() {
  const email = getContactEmail();
  const telegramUrl = getTelegramUrl();

  return (
    <>
      <PageHero
        eyebrow="Applicant portal"
        title="Track your application"
        description="Enter the email and tracking code from your submission confirmation. Status details are private and never exposed through public links."
      />
      <section className="bg-soft py-16 sm:py-20">
        <Container className="max-w-xl space-y-6">
          <StatusTracker />
          <p className="text-sm text-ink/60">
            Need help? Email{" "}
            <a href={`mailto:${email}`} className="font-medium text-emerald hover:underline">
              {email}
            </a>
            {telegramUrl ? (
              <>
                {" "}
                or message the team on{" "}
                <a
                  href={telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-emerald hover:underline"
                >
                  Telegram
                </a>
              </>
            ) : null}
            .
          </p>
        </Container>
      </section>
    </>
  );
}
