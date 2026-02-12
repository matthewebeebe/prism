interface Props {
  title: string;
  average: number;
}

export function MatrixRowHeader({ title, average }: Props) {
  return (
    <div className="flex items-center justify-between gap-2 pr-2">
      <span className="truncate text-sm font-medium text-zinc-700 dark:text-zinc-300" title={title}>
        {title}
      </span>
      {average > 0 && (
        <span className="shrink-0 text-xs text-zinc-400">
          {average.toFixed(1)}
        </span>
      )}
    </div>
  );
}
