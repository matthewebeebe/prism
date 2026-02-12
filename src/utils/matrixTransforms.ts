import type { Idea, Criterion, MatrixData, SortMode, FilterConfig, ClusterOrder } from "@/types";
import { cellKey } from "@/types";
import { mean, stddev } from "./statistics";

export function getOrderedIdeas(
  matrixData: MatrixData,
  sortMode: SortMode,
  filters: FilterConfig,
  clusterOrder: ClusterOrder | null
): Idea[] {
  let ideas = [...matrixData.ideas];

  // Apply cluster ordering if available and no other sort
  if (clusterOrder && sortMode === "default") {
    const orderMap = new Map(clusterOrder.ideaOrder.map((id, i) => [id, i]));
    ideas.sort((a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0));
  } else {
    switch (sortMode) {
      case "avg-desc":
        ideas.sort(
          (a, b) =>
            (matrixData.ideaAverages.get(b.id) ?? 0) -
            (matrixData.ideaAverages.get(a.id) ?? 0)
        );
        break;
      case "avg-asc":
        ideas.sort(
          (a, b) =>
            (matrixData.ideaAverages.get(a.id) ?? 0) -
            (matrixData.ideaAverages.get(b.id) ?? 0)
        );
        break;
      case "disagreement": {
        // Sort by average disagreement (stddev) across criteria, descending
        const avgDisagreement = (ideaId: string) => {
          const stddevs: number[] = [];
          for (const c of matrixData.criteria) {
            const cell = matrixData.cells.get(cellKey(ideaId, c.id));
            if (cell && cell.scores.length > 1) {
              stddevs.push(cell.stddev);
            }
          }
          return mean(stddevs);
        };
        ideas.sort((a, b) => avgDisagreement(b.id) - avgDisagreement(a.id));
        break;
      }
    }
  }

  // Apply top-N filter
  if (filters.topN && filters.topN > 0) {
    // Sort by average descending for filtering, then take top N
    const sorted = [...ideas].sort(
      (a, b) =>
        (matrixData.ideaAverages.get(b.id) ?? 0) -
        (matrixData.ideaAverages.get(a.id) ?? 0)
    );
    const topIds = new Set(sorted.slice(0, filters.topN).map((i) => i.id));
    ideas = ideas.filter((i) => topIds.has(i.id));
  }

  return ideas;
}

export function getOrderedCriteria(
  matrixData: MatrixData,
  clusterOrder: ClusterOrder | null
): Criterion[] {
  let criteria = [...matrixData.criteria];

  if (clusterOrder) {
    const orderMap = new Map(clusterOrder.criterionOrder.map((id, i) => [id, i]));
    criteria.sort((a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0));
  }

  return criteria;
}
