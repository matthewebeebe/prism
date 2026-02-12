"use client";

import { useState, useEffect, useCallback } from "react";
import {
  getScores,
  setScore as setScoreFn,
} from "@/lib/firestore";
import type { Score } from "@/types";

export function useScores(projectId: string) {
  const [scores, setScores] = useState<Score[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getScores(projectId);
      setScores(data);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const updateScore = async (
    userId: string,
    ideaId: string,
    criterionId: string,
    value: number
  ) => {
    await setScoreFn(projectId, userId, ideaId, criterionId, value);
    // Optimistic update
    setScores((prev) => {
      const docId = `${userId}_${ideaId}_${criterionId}`;
      const existing = prev.findIndex((s) => s.id === docId);
      const newScore = {
        id: docId,
        ideaId,
        criterionId,
        userId,
        value,
        updatedAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
      } as unknown as Score;

      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = newScore;
        return updated;
      }
      return [...prev, newScore];
    });
  };

  return { scores, loading, refresh, updateScore };
}
