"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useProject } from "@/hooks/useProject";
import { getProjectMembers } from "@/lib/firestore";
import { Button } from "@/components/ui/Button";

export default function SettingsPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const { project } = useProject(projectId);
  const [members, setMembers] = useState<{ uid: string; displayName: string; email: string }[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (project?.memberIds) {
      getProjectMembers(project.memberIds).then(setMembers);
    }
  }, [project?.memberIds]);

  if (!project) return null;

  function copyCode() {
    navigator.clipboard.writeText(project!.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="max-w-2xl space-y-8">
      <section>
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Invite Code
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Share this code with teammates so they can join.
        </p>
        <div className="mt-3 flex items-center gap-3">
          <code className="rounded-lg bg-zinc-100 px-4 py-2 text-lg font-mono font-semibold tracking-wider text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
            {project.inviteCode}
          </code>
          <Button variant="secondary" onClick={copyCode}>
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Members ({members.length})
        </h2>
        <ul className="mt-3 divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-700 dark:border-zinc-700">
          {members.map((member) => (
            <li key={member.uid} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {member.displayName}
                </p>
                <p className="text-xs text-zinc-500">{member.email}</p>
              </div>
              {member.uid === project.ownerId && (
                <span className="text-xs font-medium text-zinc-400">Owner</span>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
