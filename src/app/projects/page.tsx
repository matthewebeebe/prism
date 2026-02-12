"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/hooks/useAuth";
import { useProjects } from "@/hooks/useProjects";
import { ProjectCard } from "@/components/project/ProjectCard";
import { CreateProjectDialog } from "@/components/project/CreateProjectDialog";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";

function PrismIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-zinc-400"
    >
      <path d="M12 2 L22 20 L2 20 Z" />
    </svg>
  );
}

function GearIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </svg>
  );
}

export default function ProjectsPage() {
  return (
    <ProtectedRoute>
      <ProjectsDashboard />
    </ProtectedRoute>
  );
}

function ProjectsDashboard() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { projects, loading, refresh } = useProjects(user?.uid);
  const [showCreate, setShowCreate] = useState(false);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <PrismIcon />
            <h1 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Prism
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <GearIcon />
            <span className="text-sm text-zinc-500">
              {user?.displayName || user?.email}
            </span>
            {user?.photoURL && (
              <img
                src={user.photoURL}
                alt=""
                className="h-7 w-7 rounded-full"
                referrerPolicy="no-referrer"
              />
            )}
            <button
              onClick={signOut}
              className="text-sm font-medium text-zinc-900 hover:text-zinc-600 dark:text-zinc-100 dark:hover:text-zinc-300"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            Your Projects
          </h2>
          <div className="flex gap-2">
            <Link href="/join">
              <Button variant="secondary">Join Project</Button>
            </Link>
            <Button onClick={() => setShowCreate(true)}>New Project</Button>
          </div>
        </div>

        {loading ? (
          <div className="mt-12 flex justify-center">
            <Spinner />
          </div>
        ) : projects.length === 0 ? (
          <div className="mt-8 rounded-lg border border-dashed border-zinc-300 p-12 text-center dark:border-zinc-700">
            <p className="text-sm text-zinc-500">
              No projects yet. Create one or join with an invite code.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </main>

      <CreateProjectDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={(id) => {
          refresh();
          router.push(`/projects/${id}/setup`);
        }}
      />
    </div>
  );
}
