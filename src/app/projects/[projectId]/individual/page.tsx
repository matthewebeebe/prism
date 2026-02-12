"use client";

import { useParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useIdeas } from "@/hooks/useIdeas";
import { useCriteria } from "@/hooks/useCriteria";
import { useScores } from "@/hooks/useScores";
import { ScoringGrid } from "@/components/scoring/ScoringGrid";
import { Spinner } from "@/components/ui/Spinner";

export default function IndividualPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const { user } = useAuth();
  const { ideas, loading: ideasLoading } = useIdeas(projectId);
  const { criteria, loading: criteriaLoading } = useCriteria(projectId);
  const { scores, loading: scoresLoading, updateScore } = useScores(projectId);

  const loading = ideasLoading || criteriaLoading || scoresLoading;

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );
  }

  if (!user) return null;

  return (
    <ScoringGrid
      ideas={ideas}
      criteria={criteria}
      scores={scores}
      userId={user.uid}
      onScore={(ideaId, criterionId, value) => {
        updateScore(user.uid, ideaId, criterionId, value);
      }}
    />
  );
}
