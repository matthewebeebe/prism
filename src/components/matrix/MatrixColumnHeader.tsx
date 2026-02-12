interface Props {
  title: string;
  average: number;
}

export function MatrixColumnHeader({ title, average }: Props) {
  return (
    <div className="flex flex-col items-center gap-0.5 pb-1">
      <span
        className="max-w-[80px] truncate text-xs font-medium text-zinc-700 dark:text-zinc-300"
        title={title}
      >
        {title}
      </span>
      {average > 0 && (
        <span className="text-[10px] text-zinc-400">
          {average.toFixed(1)}
        </span>
      )}
    </div>
  );
}
