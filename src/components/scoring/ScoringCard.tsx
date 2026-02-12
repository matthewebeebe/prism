"use client";

import { clsx } from "clsx";
import type { Idea, Criterion } from "@/types";
import { SCORE_MIN, SCORE_MAX, SCORE_LABELS } from "@/utils/constants";

interface Props {
  idea: Idea;
  criteria: Criterion[];
  scores: Map<string, number>; // key: criterionId → value
  onScore: (criterionId: string, value: number) => void;
}

export function ScoringCard({ idea, criteria, scores, onScore }: Props) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
      <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
        {idea.title}
      </h3>
      {idea.description && (
        <p className="mt-1 text-sm text-zinc-500">{idea.description}</p>
      )}

      <div className="mt-4 space-y-3">
        {criteria.map((criterion) => {
          const currentScore = scores.get(criterion.id);
          return (
            <div key={criterion.id}>
              <p className="mb-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                {criterion.title}
              </p>
              <div className="flex gap-1">
                {Array.from({ length: SCORE_MAX - SCORE_MIN + 1 }, (_, i) => {
                  const value = SCORE_MIN + i;
                  const isSelected = currentScore === value;
                  return (
                    <button
                      key={value}
                      onClick={() => onScore(criterion.id, value)}
                      title={SCORE_LABELS[value]}
                      className={clsx(
                        "flex h-8 w-8 items-center justify-center rounded text-sm font-medium transition-colors",
                        isSelected
                          ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                          : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
                      )}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
