"use client";

import { useState, useEffect, useCallback } from "react";
import { getUserProjects } from "@/lib/firestore";
import type { Project } from "@/types";

export function useProjects(userId: string | undefined) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await getUserProjects(userId);
      setProjects(data);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { projects, loading, refresh };
}
