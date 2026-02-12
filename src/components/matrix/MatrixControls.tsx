"use client";

import type { SortMode, FilterConfig } from "@/types";

interface Props {
  sortMode: SortMode;
  onSortChange: (mode: SortMode) => void;
  filters: FilterConfig;
  onFilterChange: (filters: FilterConfig) => void;
  clusterEnabled: boolean;
  onClusterToggle: (enabled: boolean) => void;
  ideaCount: number;
}

export function MatrixControls({
  sortMode,
  onSortChange,
  filters,
  onFilterChange,
  clusterEnabled,
  onClusterToggle,
  ideaCount,
}: Props) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="flex items-center gap-2">
        <label className="text-xs font-medium text-zinc-500">Sort:</label>
        <select
          value={sortMode}
          onChange={(e) => onSortChange(e.target.value as SortMode)}
          className="rounded border border-zinc-300 bg-white px-2 py-1 text-sm text-zinc-700 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
        >
          <option value="default">Default</option>
          <option value="avg-desc">Avg Score (High to Low)</option>
          <option value="avg-asc">Avg Score (Low to High)</option>
          <option value="disagreement">Most Disagreement</option>
        </select>
      </div>

      <div className="flex items-center gap-2">
        <label className="text-xs font-medium text-zinc-500">Top N:</label>
        <input
          type="number"
          min={0}
          max={ideaCount}
          value={filters.topN ?? ""}
          onChange={(e) =>
            onFilterChange({
              ...filters,
              topN: e.target.value ? parseInt(e.target.value) : null,
            })
          }
          placeholder="All"
          className="w-16 rounded border border-zinc-300 bg-white px-2 py-1 text-sm text-zinc-700 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
        <input
          type="checkbox"
          checked={clusterEnabled}
          onChange={(e) => onClusterToggle(e.target.checked)}
          className="rounded"
        />
        Cluster
      </label>
    </div>
  );
}
