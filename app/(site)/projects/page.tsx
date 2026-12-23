import type { Metadata } from "next";
import { FEATURED_PROJECTS, SITE } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Projects",
  description: `Projects and initiatives by ${SITE.name}.`,
};

export default function ProjectsPage() {
  return (
    <>
      <PageHero
        eyebrow="Projects & initiatives"
        title="Work shaped by the community."
        description="ITQAN DEVELOPERS is organized by ASTU_MSJ. Members build production-level projects and contribute to bootcamps and other community initiatives."
      />

      <section className="bg-soft py-16 sm:py-20">
        <Container className="space-y-8">
          {FEATURED_PROJECTS.map((project) => (
            <article
              id={project.slug}
              key={project.slug}
              className="scroll-mt-28 border border-emerald/10 bg-white px-6 py-8 sm:px-8"
            >
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                  {project.name}
                </h2>
                <span className="text-xs uppercase tracking-[0.16em] text-gold-deep">
                  {project.status}
                </span>
              </div>
              <p className="mt-4 max-w-3xl leading-relaxed text-ink/70">
                {project.description}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-emerald/15 px-3 py-1 text-xs text-ink/60"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
          <Button href="/apply" variant="secondary">
            Apply for first selection
          </Button>
        </Container>
      </section>
    </>
  );
}
