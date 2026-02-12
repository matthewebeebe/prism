"use client";

import { clsx } from "clsx";
import { SCORE_MIN, SCORE_MAX, SCORE_LABELS } from "@/utils/constants";

interface Props {
  currentValue: number | null;
  onSelect: (value: number) => void;
  onClose: () => void;
}

export function ScoreInput({ currentValue, onSelect, onClose }: Props) {
  return (
    <div className="absolute left-1/2 top-full z-50 mt-1 -translate-x-1/2">
      <div className="rounded-lg border border-zinc-200 bg-white p-2 shadow-lg dark:border-zinc-700 dark:bg-zinc-800">
        <div className="flex gap-1">
          {Array.from({ length: SCORE_MAX - SCORE_MIN + 1 }, (_, i) => {
            const value = SCORE_MIN + i;
            const isSelected = currentValue === value;
            return (
              <button
                key={value}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(value);
                  onClose();
                }}
                title={SCORE_LABELS[value]}
                className={clsx(
                  "flex h-8 w-8 items-center justify-center rounded text-sm font-medium transition-colors",
                  isSelected
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-600"
                )}
              >
                {value}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
