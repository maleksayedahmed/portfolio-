import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPortfolioData } from "@/lib/store";
import { ProjectDetailView } from "@/components/ProjectDetailView";

export const dynamic = "force-dynamic";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPortfolioData();
  const project = data.projects.find((p) => p.slug === slug);

  if (!project) {
    return { title: "Project Not Found" };
  }

  return {
    title: `${project.title} — ${data.profile.displayName}`,
    description: project.summary,
    openGraph: {
      title: `${project.title} — Case Study`,
      description: project.summary,
      images: project.coverImage ? [{ url: project.coverImage }] : undefined,
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const data = await getPortfolioData();
  const published = data.projects.filter((p) => p.isPublished);
  const project = data.projects.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  const currentIdx = published.findIndex((p) => p.slug === project.slug);
  const prevProject =
    currentIdx > 0
      ? published[currentIdx - 1]
      : published[published.length - 1] ?? null;
  const nextProject =
    currentIdx >= 0 && currentIdx < published.length - 1
      ? published[currentIdx + 1]
      : published[0] ?? null;

  return (
    <ProjectDetailView
      project={project}
      profile={data.profile}
      prevProject={prevProject && prevProject.slug !== project.slug ? prevProject : null}
      nextProject={nextProject && nextProject.slug !== project.slug ? nextProject : null}
    />
  );
}
