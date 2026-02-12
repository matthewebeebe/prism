"use client";

import { Fragment } from "react";
import type { MatrixData, ClusterOrder } from "@/types";
import type { SortMode, FilterConfig } from "@/types";
import { cellKey } from "@/types";
import { getOrderedIdeas, getOrderedCriteria } from "@/utils/matrixTransforms";
import { MatrixCell } from "./MatrixCell";
import { MatrixRowHeader } from "./MatrixRowHeader";
import { MatrixColumnHeader } from "./MatrixColumnHeader";
import { ColorLegend } from "./ColorLegend";

interface Props {
  matrixData: MatrixData;
  sortMode: SortMode;
  filters: FilterConfig;
  clusterOrder: ClusterOrder | null;
  onScore: (ideaId: string, criterionId: string, value: number) => void;
}

export function MatrixHeatmap({
  matrixData,
  sortMode,
  filters,
  clusterOrder,
  onScore,
}: Props) {
  const orderedIdeas = getOrderedIdeas(matrixData, sortMode, filters, clusterOrder);
  const orderedCriteria = getOrderedCriteria(matrixData, clusterOrder);

  if (orderedIdeas.length === 0 || orderedCriteria.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-zinc-300 p-12 text-center dark:border-zinc-700">
        <p className="text-sm text-zinc-500">
          Add ideas and criteria in the Setup tab to see the matrix.
        </p>
      </div>
    );
  }

  const colCount = orderedCriteria.length;

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <div
          className="inline-grid gap-px bg-zinc-200 dark:bg-zinc-700"
          style={{
            gridTemplateColumns: `180px repeat(${colCount}, minmax(80px, 1fr))`,
          }}
        >
          {/* Top-left corner */}
          <div className="bg-zinc-50 dark:bg-zinc-950" />

          {/* Column headers */}
          {orderedCriteria.map((criterion) => (
            <div
              key={criterion.id}
              className="flex items-end justify-center bg-zinc-50 p-2 dark:bg-zinc-950"
            >
              <MatrixColumnHeader
                title={criterion.title}
                average={matrixData.criterionAverages.get(criterion.id) ?? 0}
              />
            </div>
          ))}

          {/* Data rows */}
          {orderedIdeas.map((idea) => (
            <Fragment key={idea.id}>
              {/* Row header */}
              <div
                className="flex items-center bg-zinc-50 px-3 py-2 dark:bg-zinc-950"
              >
                <MatrixRowHeader
                  title={idea.title}
                  average={matrixData.ideaAverages.get(idea.id) ?? 0}
                />
              </div>

              {/* Cells */}
              {orderedCriteria.map((criterion) => {
                const key = cellKey(idea.id, criterion.id);
                const cell = matrixData.cells.get(key);
                if (!cell) return <div key={key} />;
                return (
                  <MatrixCell
                    key={key}
                    cell={cell}
                    onScore={(value) => onScore(idea.id, criterion.id, value)}
                  />
                );
              })}
            </Fragment>
          ))}
        </div>
      </div>

      <ColorLegend />
    </div>
  );
}
