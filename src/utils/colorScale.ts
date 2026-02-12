import { scaleSequential } from "d3-scale";
import { interpolateRdYlGn } from "d3-scale-chromatic";

// Score range 1-5 mapped to Red (poor) → Yellow (moderate) → Green (excellent)
export const scoreColorScale = scaleSequential(interpolateRdYlGn).domain([1, 5]);

export function getScoreColor(meanScore: number): string {
  return scoreColorScale(meanScore);
}

export function getEmptyCellColor(): string {
  return "rgba(0, 0, 0, 0.03)";
}
