"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { JoinProjectForm } from "@/components/project/JoinProjectForm";

export default function JoinPage() {
  return (
    <ProtectedRoute>
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 dark:bg-zinc-950">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              Join a Project
            </h1>
            <p className="mt-2 text-sm text-zinc-500">
              Enter the invite code shared by your team
            </p>
          </div>
          <Suspense>
            <JoinPageInner />
          </Suspense>
        </div>
      </div>
    </ProtectedRoute>
  );
}

function JoinPageInner() {
  const searchParams = useSearchParams();
  const code = searchParams.get("code") || "";
  return <JoinProjectForm initialCode={code} />;
}
