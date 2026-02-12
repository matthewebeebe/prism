"use client";

import { ReactNode } from "react";
import { useParams, usePathname } from "next/navigation";
import Link from "next/link";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useProject } from "@/hooks/useProject";
import { useAuth } from "@/hooks/useAuth";
import { Spinner } from "@/components/ui/Spinner";

export default function ProjectLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <ProjectShell>{children}</ProjectShell>
    </ProtectedRoute>
  );
}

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

function ProjectShell({ children }: { children: ReactNode }) {
  const params = useParams();
  const pathname = usePathname();
  const projectId = params.projectId as string;
  const { project, loading } = useProject(projectId);
  const { user, signOut } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-zinc-500">Project not found.</p>
      </div>
    );
  }

  const tabs = [
    { label: "Setup", href: `/projects/${projectId}/setup` },
    { label: "Scoring", href: `/projects/${projectId}/individual` },
    { label: "Matrix", href: `/projects/${projectId}/matrix` },
    { label: "Disagreement", href: `/projects/${projectId}/disagreement` },
    { label: "Settings", href: `/projects/${projectId}/settings` },
  ];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto max-w-6xl px-4">
          {/* Top bar */}
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-2">
              <PrismIcon />
              <Link
                href="/projects"
                className="text-sm font-semibold text-zinc-900 hover:text-zinc-600 dark:text-zinc-100 dark:hover:text-zinc-300"
              >
                Prism
              </Link>
              <span className="text-sm text-zinc-300 dark:text-zinc-600">/</span>
              <span className="text-sm font-medium text-zinc-500">
                {project.name}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link href={`/projects/${projectId}/settings`}>
                <GearIcon />
              </Link>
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

          {/* Tab bar */}
          <nav className="-mb-px flex gap-6">
            {tabs.map((tab) => {
              const isActive = pathname === tab.href;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={
                    isActive
                      ? "border-b-2 border-zinc-900 px-1 py-2 text-sm font-medium text-zinc-900 dark:border-zinc-100 dark:text-zinc-100"
                      : "border-b-2 border-transparent px-1 py-2 text-sm font-medium text-zinc-400 transition-colors hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-300"
                  }
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
