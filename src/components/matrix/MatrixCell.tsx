"use client";

import { useState, useRef, useEffect } from "react";
import type { CellData } from "@/types";
import { getScoreColor, getEmptyCellColor } from "@/utils/colorScale";
import { DisagreementBadge } from "./DisagreementBadge";
import { ScoreInput } from "./ScoreInput";

interface Props {
  cell: CellData;
  onScore: (value: number) => void;
}

export function MatrixCell({ cell, onScore }: Props) {
  const [showInput, setShowInput] = useState(false);
  const cellRef = useRef<HTMLDivElement>(null);

  const hasScores = cell.scores.length > 0;
  const bgColor = hasScores ? getScoreColor(cell.mean) : getEmptyCellColor();

  // Determine text color based on background brightness
  const textColor = hasScores ? getContrastColor(cell.mean) : "text-zinc-400";

  useEffect(() => {
    if (!showInput) return;
    function handleClickOutside(e: MouseEvent) {
      if (cellRef.current && !cellRef.current.contains(e.target as Node)) {
        setShowInput(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showInput]);

  return (
    <div
      ref={cellRef}
      className="relative flex h-12 cursor-pointer items-center justify-center text-sm font-medium transition-transform hover:scale-105"
      style={{ backgroundColor: bgColor }}
      onClick={() => setShowInput(!showInput)}
    >
      <span className={textColor}>
        {hasScores ? cell.mean.toFixed(1) : "—"}
      </span>
      {cell.highDisagreement && <DisagreementBadge stddev={cell.stddev} />}
      {showInput && (
        <ScoreInput
          currentValue={cell.userScore}
          onSelect={onScore}
          onClose={() => setShowInput(false)}
        />
      )}
    </div>
  );
}

function getContrastColor(meanScore: number): string {
  // Scores near the middle (yellow area) need dark text; extremes may too
  return "text-zinc-900";
}
