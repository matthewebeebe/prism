"use client";

import { useMemo } from "react";
import type { Idea, Criterion, Score, MatrixData, CellData } from "@/types";
import { cellKey } from "@/types";
import { mean, variance, stddev } from "@/utils/statistics";
import { DISAGREEMENT_THRESHOLD } from "@/utils/constants";

export function useMatrixData(
  ideas: Idea[],
  criteria: Criterion[],
  scores: Score[],
  currentUserId: string | undefined
): MatrixData | null {
  return useMemo(() => {
    if (ideas.length === 0 || criteria.length === 0) return null;

    // Group scores by cell
    const scoresByCell = new Map<string, number[]>();
    const userScoreByCell = new Map<string, number>();

    for (const score of scores) {
      const key = cellKey(score.ideaId, score.criterionId);
      if (!scoresByCell.has(key)) {
        scoresByCell.set(key, []);
      }
      scoresByCell.get(key)!.push(score.value);

      if (currentUserId && score.userId === currentUserId) {
        userScoreByCell.set(key, score.value);
      }
    }

    // Compute cell data
    const cells = new Map<string, CellData>();
    for (const idea of ideas) {
      for (const criterion of criteria) {
        const key = cellKey(idea.id, criterion.id);
        const cellScores = scoresByCell.get(key) || [];
        const cellMean = mean(cellScores);
        const cellVariance = variance(cellScores);
        const cellStddev = stddev(cellScores);

        cells.set(key, {
          ideaId: idea.id,
          criterionId: criterion.id,
          scores: cellScores,
          mean: cellMean,
          variance: cellVariance,
          stddev: cellStddev,
          userScore: userScoreByCell.get(key) ?? null,
          highDisagreement: cellStddev > DISAGREEMENT_THRESHOLD,
        });
      }
    }

    // Compute idea averages (average of means across all criteria)
    const ideaAverages = new Map<string, number>();
    for (const idea of ideas) {
      const means: number[] = [];
      for (const criterion of criteria) {
        const cell = cells.get(cellKey(idea.id, criterion.id));
        if (cell && cell.scores.length > 0) {
          means.push(cell.mean);
        }
      }
      ideaAverages.set(idea.id, mean(means));
    }

    // Compute criterion averages (average of means across all ideas)
    const criterionAverages = new Map<string, number>();
    for (const criterion of criteria) {
      const means: number[] = [];
      for (const idea of ideas) {
        const cell = cells.get(cellKey(idea.id, criterion.id));
        if (cell && cell.scores.length > 0) {
          means.push(cell.mean);
        }
      }
      criterionAverages.set(criterion.id, mean(means));
    }

    return { ideas, criteria, cells, ideaAverages, criterionAverages };
  }, [ideas, criteria, scores, currentUserId]);
}
