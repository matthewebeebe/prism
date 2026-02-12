"use client";

import { clsx } from "clsx";
import type { Idea, Criterion, Score } from "@/types";
import { SCORE_MIN, SCORE_MAX, SCORE_LABELS } from "@/utils/constants";

interface Props {
  ideas: Idea[];
  criteria: Criterion[];
  scores: Score[];
  userId: string;
  onScore: (ideaId: string, criterionId: string, value: number) => void;
}

function ScoreButtons({
  currentScore,
  onScore,
}: {
  currentScore: number | undefined;
  onScore: (value: number) => void;
}) {
  return (
    <div className="flex gap-px">
      {Array.from({ length: SCORE_MAX - SCORE_MIN + 1 }, (_, i) => {
        const value = SCORE_MIN + i;
        const isSelected = currentScore === value;
        return (
          <button
            key={value}
            onClick={() => onScore(value)}
            title={SCORE_LABELS[value]}
            className={clsx(
              "flex h-6 w-6 items-center justify-center text-xs font-medium transition-colors",
              i === 0 && "rounded-l",
              i === SCORE_MAX - SCORE_MIN && "rounded-r",
              isSelected
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
            )}
          >
            {value}
          </button>
        );
      })}
    </div>
  );
}

export function ScoringGrid({ ideas, criteria, scores, userId, onScore }: Props) {
  // Build lookup: ideaId → criterionId → value for current user
  const userScores = new Map<string, Map<string, number>>();
  for (const score of scores) {
    if (score.userId !== userId) continue;
    if (!userScores.has(score.ideaId)) {
      userScores.set(score.ideaId, new Map());
    }
    userScores.get(score.ideaId)!.set(score.criterionId, score.value);
  }

  if (ideas.length === 0 || criteria.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-zinc-300 p-12 text-center dark:border-zinc-700">
        <p className="text-sm text-zinc-500">
          Add ideas and criteria in the Setup tab before scoring.
        </p>
      </div>
    );
  }

  // Count scored cells
  const totalCells = ideas.length * criteria.length;
  let scoredCells = 0;
  for (const ideaScores of userScores.values()) {
    scoredCells += ideaScores.size;
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-zinc-500">
        Scored {scoredCells} of {totalCells} cells
      </p>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 bg-zinc-50 px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:bg-zinc-950">
                Idea
              </th>
              {criteria.map((criterion) => (
                <th
                  key={criterion.id}
                  className="px-2 py-2 text-center text-xs font-medium text-zinc-500"
                >
                  <span className="block max-w-[120px] truncate" title={criterion.title}>
                    {criterion.title}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {ideas.map((idea) => {
              const ideaScores = userScores.get(idea.id) || new Map<string, number>();
              return (
                <tr key={idea.id} className="group">
                  <td className="sticky left-0 z-10 bg-white px-3 py-2.5 dark:bg-zinc-900">
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {idea.title}
                    </p>
                    {idea.description && (
                      <p className="mt-0.5 max-w-[200px] truncate text-xs text-zinc-400">
                        {idea.description}
                      </p>
                    )}
                  </td>
                  {criteria.map((criterion) => (
                    <td key={criterion.id} className="px-2 py-2.5 text-center">
                      <ScoreButtons
                        currentScore={ideaScores.get(criterion.id)}
                        onScore={(value) => onScore(idea.id, criterion.id, value)}
                      />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
