import { getScoreColor } from "@/utils/colorScale";
import { SCORE_MIN, SCORE_MAX, SCORE_LABELS } from "@/utils/constants";

export function ColorLegend() {
  const steps = Array.from(
    { length: SCORE_MAX - SCORE_MIN + 1 },
    (_, i) => SCORE_MIN + i
  );

  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-zinc-500">Score:</span>
      <div className="flex items-center gap-1">
        {steps.map((value) => (
          <div key={value} className="flex flex-col items-center gap-0.5">
            <div
              className="h-4 w-8 rounded-sm"
              style={{ backgroundColor: getScoreColor(value) }}
            />
            <span className="text-[10px] text-zinc-400" title={SCORE_LABELS[value]}>
              {value}
            </span>
          </div>
        ))}
      </div>
      <div className="ml-2 flex items-center gap-1">
        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[8px] font-bold text-white">
          !
        </span>
        <span className="text-xs text-zinc-500">High disagreement</span>
      </div>
    </div>
  );
}
