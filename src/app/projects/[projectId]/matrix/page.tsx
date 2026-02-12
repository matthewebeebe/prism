"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useIdeas } from "@/hooks/useIdeas";
import { useCriteria } from "@/hooks/useCriteria";
import { useScores } from "@/hooks/useScores";
import { useMatrixData } from "@/hooks/useMatrixData";
import { useClustering } from "@/hooks/useClustering";
import { MatrixHeatmap } from "@/components/matrix/MatrixHeatmap";
import { MatrixControls } from "@/components/matrix/MatrixControls";
import { Spinner } from "@/components/ui/Spinner";
import { Button } from "@/components/ui/Button";
import type { SortMode, FilterConfig } from "@/types";

export default function MatrixPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const { user } = useAuth();
  const { ideas, loading: ideasLoading } = useIdeas(projectId);
  const { criteria, loading: criteriaLoading } = useCriteria(projectId);
  const { scores, loading: scoresLoading, updateScore, refresh } = useScores(projectId);

  const matrixData = useMatrixData(ideas, criteria, scores, user?.uid);

  const [sortMode, setSortMode] = useState<SortMode>("default");
  const [filters, setFilters] = useState<FilterConfig>({
    topN: null,
    minCriterionAvg: null,
    hideFullAgreement: false,
  });
  const [clusterEnabled, setClusterEnabled] = useState(false);
  const clusterOrder = useClustering(matrixData, clusterEnabled);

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
          Add ideas and criteria in the Setup tab to see the matrix.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <MatrixControls
          sortMode={sortMode}
          onSortChange={setSortMode}
          filters={filters}
          onFilterChange={setFilters}
          clusterEnabled={clusterEnabled}
          onClusterToggle={setClusterEnabled}
          ideaCount={ideas.length}
        />
        <Button variant="ghost" onClick={refresh} className="text-xs">
          Refresh
        </Button>
      </div>

      <MatrixHeatmap
        matrixData={matrixData}
        sortMode={sortMode}
        filters={filters}
        clusterOrder={clusterOrder}
        onScore={(ideaId, criterionId, value) => {
          if (user) updateScore(user.uid, ideaId, criterionId, value);
        }}
      />
    </div>
  );
}
