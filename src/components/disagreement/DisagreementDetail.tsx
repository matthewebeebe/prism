"use client";

import type { CellData } from "@/types";
import { getScoreColor } from "@/utils/colorScale";
import { SCORE_MIN, SCORE_MAX } from "@/utils/constants";

interface Props {
  cell: CellData;
  memberNames: Map<string, string>; // userId → displayName
  scoresByUser: Map<string, number>; // userId → score value for this cell
}

export function DisagreementDetail({ cell, memberNames, scoresByUser }: Props) {
  // Build score distribution (count per value)
  const distribution = new Map<number, number>();
  for (let v = SCORE_MIN; v <= SCORE_MAX; v++) {
    distribution.set(v, 0);
  }
  for (const score of cell.scores) {
    distribution.set(score, (distribution.get(score) || 0) + 1);
  }

  return (
    <div className="space-y-3">
      {/* Distribution bar */}
      <div className="flex gap-1">
        {Array.from({ length: SCORE_MAX - SCORE_MIN + 1 }, (_, i) => {
          const value = SCORE_MIN + i;
          const count = distribution.get(value) || 0;
          return (
            <div key={value} className="flex flex-col items-center gap-1">
              <div
                className="flex h-6 w-10 items-center justify-center rounded text-xs font-medium"
                style={{ backgroundColor: getScoreColor(value) }}
              >
                {count > 0 ? count : ""}
              </div>
              <span className="text-[10px] text-zinc-400">{value}</span>
            </div>
          );
        })}
      </div>

      {/* Individual scores */}
      {scoresByUser.size > 0 && (
        <div className="space-y-1">
          {Array.from(scoresByUser.entries()).map(([userId, score]) => (
            <div key={userId} className="flex items-center gap-2 text-sm">
              <span className="text-zinc-500">
                {memberNames.get(userId) || userId.slice(0, 6)}:
              </span>
              <div
                className="flex h-5 w-5 items-center justify-center rounded text-xs font-medium"
                style={{ backgroundColor: getScoreColor(score) }}
              >
                {score}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
