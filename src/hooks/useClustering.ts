"use client";

import { useMemo } from "react";
import type { MatrixData, ClusterOrder } from "@/types";
import { computeClusterOrder } from "@/utils/clustering";

export function useClustering(
  matrixData: MatrixData | null,
  enabled: boolean
): ClusterOrder | null {
  return useMemo(() => {
    if (!enabled || !matrixData) return null;
    return computeClusterOrder(matrixData);
  }, [matrixData, enabled]);
}
