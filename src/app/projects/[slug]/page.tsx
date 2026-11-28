import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectDetail } from "@/components/project-detail";
import { SiteHeader } from "@/components/site-header";
import { getProject, projects } from "@/content/projects";
import { site } from "@/content/site";

/** Every project page is prerendered at build time. */
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  // The root layout's template appends " | <name>".
  const shareTitle = `${project.title} | ${site.name}`;
  return {
    title: project.title,
    description: `${project.tagline}. ${project.summary}`,
    openGraph: {
      type: "article",
      title: shareTitle,
      description: project.summary,
      siteName: site.name,
      authors: [site.name],
    },
    twitter: { card: "summary", title: shareTitle, description: project.summary },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const next = projects[(projects.indexOf(project) + 1) % projects.length];

  return (
    <>
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-on-base focus:px-4 focus:py-2 focus:text-(color:--color-base) focus:text-sm"
        href="#main"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main className="overflow-x-clip" id="main">
        <ProjectDetail next={next} project={project} />
      </main>
    </>
  );
}
