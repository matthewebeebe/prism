"use client";

import { useState } from "react";
import type { MatrixData, CellData, Score } from "@/types";
import { cellKey } from "@/types";
import { DisagreementDetail } from "./DisagreementDetail";

interface Props {
  matrixData: MatrixData;
  scores: Score[];
  memberNames: Map<string, string>;
}

interface RankedCell {
  cell: CellData;
  ideaTitle: string;
  criterionTitle: string;
}

export function DisagreementTable({ matrixData, scores, memberNames }: Props) {
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  // Rank all cells by stddev descending, only include cells with 2+ scores
  const rankedCells: RankedCell[] = [];
  const ideaMap = new Map(matrixData.ideas.map((i) => [i.id, i]));
  const criterionMap = new Map(matrixData.criteria.map((c) => [c.id, c]));

  for (const [key, cell] of matrixData.cells) {
    if (cell.scores.length < 2) continue;
    if (cell.stddev === 0) continue;
    const idea = ideaMap.get(cell.ideaId);
    const criterion = criterionMap.get(cell.criterionId);
    if (!idea || !criterion) continue;
    rankedCells.push({
      cell,
      ideaTitle: idea.title,
      criterionTitle: criterion.title,
    });
  }

  rankedCells.sort((a, b) => b.cell.stddev - a.cell.stddev);

  // Build per-cell score lookup: cellKey → Map<userId, score>
  const scoresByCell = new Map<string, Map<string, number>>();
  for (const score of scores) {
    const key = cellKey(score.ideaId, score.criterionId);
    if (!scoresByCell.has(key)) {
      scoresByCell.set(key, new Map());
    }
    scoresByCell.get(key)!.set(score.userId, score.value);
  }

  if (rankedCells.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-zinc-300 p-12 text-center dark:border-zinc-700">
        <p className="text-sm text-zinc-500">
          No disagreements found. All scored cells have full agreement.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {rankedCells.map(({ cell, ideaTitle, criterionTitle }) => {
        const key = cellKey(cell.ideaId, cell.criterionId);
        const isExpanded = expandedKey === key;

        return (
          <div
            key={key}
            className="rounded-lg border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900"
          >
            <button
              className="flex w-full items-center justify-between px-4 py-3 text-left"
              onClick={() => setExpandedKey(isExpanded ? null : key)}
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {ideaTitle}{" "}
                  <span className="text-zinc-400">&times;</span>{" "}
                  {criterionTitle}
                </p>
              </div>
              <div className="ml-4 flex shrink-0 items-center gap-3">
                <span className="text-sm text-zinc-500">
                  Mean: {cell.mean.toFixed(1)}
                </span>
                <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                  SD: {cell.stddev.toFixed(2)}
                </span>
                <span className="text-zinc-400">{isExpanded ? "−" : "+"}</span>
              </div>
            </button>

            {isExpanded && (
              <div className="border-t border-zinc-100 px-4 py-3 dark:border-zinc-800">
                <DisagreementDetail
                  cell={cell}
                  memberNames={memberNames}
                  scoresByUser={scoresByCell.get(key) || new Map()}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
