"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/Button";

interface Props {
  onSubmit: (titles: string[]) => Promise<void>;
  label: string;
  submitLabel?: string;
}

function parseLines(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function BulkAddForm({ onSubmit, label, submitLabel }: Props) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const items = useMemo(() => parseLines(text), [text]);

  async function handleSubmit() {
    if (items.length === 0) return;
    setLoading(true);
    try {
      await onSubmit(items);
      setText("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={`One ${label} per line...\n\nExample:\nFirst ${label}\nSecond ${label}\nThird ${label}`}
        rows={6}
        className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500"
      />
      <div className="flex items-center justify-between">
        <span className="text-xs text-zinc-400">
          {items.length === 0
            ? "Paste or type a list"
            : `${items.length} ${items.length === 1 ? "item" : "items"}`}
        </span>
        <Button
          onClick={handleSubmit}
          loading={loading}
          disabled={items.length === 0}
          className="text-sm"
        >
          {submitLabel ?? `Add ${items.length} ${items.length === 1 ? "item" : "items"}`}
        </Button>
      </div>
    </div>
  );
}
