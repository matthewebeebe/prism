"use client";

import { useState } from "react";
import type { Criterion } from "@/types";
import { CriterionForm } from "./CriterionForm";
import { BulkAddForm } from "./BulkAddForm";
import { Button } from "@/components/ui/Button";

type AddMode = "single" | "bulk";

interface Props {
  criteria: Criterion[];
  onAdd: (title: string, description: string | null) => Promise<void>;
  onBulkAdd: (titles: string[]) => Promise<void>;
  onEdit: (criterionId: string, title: string, description: string | null) => Promise<void>;
  onRemove: (criterionId: string) => Promise<void>;
}

export function CriterionList({ criteria, onAdd, onBulkAdd, onEdit, onRemove }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [addMode, setAddMode] = useState<AddMode>("single");

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
        Criteria ({criteria.length})
      </h3>

      <ul className="space-y-2">
        {criteria.map((criterion) =>
          editingId === criterion.id ? (
            <li key={criterion.id} className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-700">
              <CriterionForm
                initialTitle={criterion.title}
                initialDescription={criterion.description || ""}
                submitLabel="Save"
                onSubmit={async (title, desc) => {
                  await onEdit(criterion.id, title, desc);
                  setEditingId(null);
                }}
                onCancel={() => setEditingId(null)}
              />
            </li>
          ) : (
            <li
              key={criterion.id}
              className="group flex items-start justify-between rounded-lg border border-zinc-200 p-3 dark:border-zinc-700"
            >
              <div className="min-w-0">
                <p className="font-medium text-zinc-900 dark:text-zinc-100">
                  {criterion.title}
                </p>
                {criterion.description && (
                  <p className="mt-0.5 text-sm text-zinc-500 line-clamp-2">
                    {criterion.description}
                  </p>
                )}
              </div>
              <div className="ml-3 flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <Button
                  variant="ghost"
                  className="h-7 px-2 text-xs"
                  onClick={() => setEditingId(criterion.id)}
                >
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  className="h-7 px-2 text-xs text-red-600 hover:text-red-700"
                  onClick={() => onRemove(criterion.id)}
                >
                  Delete
                </Button>
              </div>
            </li>
          )
        )}
      </ul>

      <div className="rounded-lg border border-dashed border-zinc-300 p-3 dark:border-zinc-600">
        <div className="mb-3 flex gap-1">
          <button
            onClick={() => setAddMode("single")}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              addMode === "single"
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
            }`}
          >
            Add One
          </button>
          <button
            onClick={() => setAddMode("bulk")}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              addMode === "bulk"
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
            }`}
          >
            Paste List
          </button>
        </div>
        {addMode === "single" ? (
          <CriterionForm onSubmit={onAdd} />
        ) : (
          <BulkAddForm onSubmit={onBulkAdd} label="criterion" />
        )}
      </div>
    </div>
  );
}
