import Link from "next/link";
import type { Project } from "@/types";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Link
      href={`/projects/${project.id}/matrix`}
      className="block rounded-lg border border-zinc-200 bg-white p-5 transition-shadow hover:shadow-md dark:border-zinc-700 dark:bg-zinc-900"
    >
      <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
        {project.name}
      </h3>
      {project.description && (
        <p className="mt-1 text-sm text-zinc-500 line-clamp-2">
          {project.description}
        </p>
      )}
      <p className="mt-3 text-xs text-zinc-400">
        {project.memberIds.length} member{project.memberIds.length !== 1 && "s"}
      </p>
    </Link>
  );
}
