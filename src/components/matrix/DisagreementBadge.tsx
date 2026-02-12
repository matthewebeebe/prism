interface Props {
  stddev: number;
}

export function DisagreementBadge({ stddev }: Props) {
  return (
    <span
      title={`Disagreement: ${stddev.toFixed(2)} stddev`}
      className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[8px] font-bold text-white"
    >
      !
    </span>
  );
}
