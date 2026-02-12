"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useIdeas } from "@/hooks/useIdeas";
import { useCriteria } from "@/hooks/useCriteria";
import { useScores } from "@/hooks/useScores";
import { useMatrixData } from "@/hooks/useMatrixData";
import { useProject } from "@/hooks/useProject";
import { getProjectMembers } from "@/lib/firestore";
import { DisagreementTable } from "@/components/disagreement/DisagreementTable";
import { Spinner } from "@/components/ui/Spinner";

export default function DisagreementPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const { user } = useAuth();
  const { project } = useProject(projectId);
  const { ideas, loading: ideasLoading } = useIdeas(projectId);
  const { criteria, loading: criteriaLoading } = useCriteria(projectId);
  const { scores, loading: scoresLoading } = useScores(projectId);
  const matrixData = useMatrixData(ideas, criteria, scores, user?.uid);

  const [memberNames, setMemberNames] = useState<Map<string, string>>(new Map());

  useEffect(() => {
    if (project?.memberIds) {
      getProjectMembers(project.memberIds).then((members) => {
        const map = new Map<string, string>();
        for (const m of members) {
          map.set(m.uid, m.displayName);
        }
        setMemberNames(map);
      });
    }
  }, [project?.memberIds]);

  const loading = ideasLoading || criteriaLoading || scoresLoading;

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );
  }

  if (!matrixData) {
    return (
      <div className="rounded-lg border border-dashed border-zinc-300 p-12 text-center dark:border-zinc-700">
        <p className="text-sm text-zinc-500">
          Add ideas, criteria, and have multiple team members score to see disagreements.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Disagreements
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Cells ranked by standard deviation — highest disagreement first.
        </p>
      </div>
      <DisagreementTable
        matrixData={matrixData}
        scores={scores}
        memberNames={memberNames}
      />
    </div>
  );
}
