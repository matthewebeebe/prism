"use client";

import { useState, useEffect, useCallback } from "react";
import {
  getIdeas,
  createIdea as createIdeaFn,
  createIdeasBatch,
  updateIdea as updateIdeaFn,
  deleteIdea as deleteIdeaFn,
} from "@/lib/firestore";
import type { Idea } from "@/types";

export function useIdeas(projectId: string) {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const data = await getIdeas(projectId);
    setIdeas(data);
  }, [projectId]);

  useEffect(() => {
    setLoading(true);
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const addIdea = async (title: string, description: string | null, createdBy: string) => {
    const order = ideas.length;
    const id = await createIdeaFn(projectId, { title, description, createdBy, order });
    await refresh();
    return id;
  };

  const editIdea = async (ideaId: string, data: Partial<Pick<Idea, "title" | "description" | "tags">>) => {
    await updateIdeaFn(projectId, ideaId, data);
    await refresh();
  };

  const removeIdea = async (ideaId: string) => {
    await deleteIdeaFn(projectId, ideaId);
    await refresh();
  };

  const bulkAddIdeas = async (titles: string[], createdBy: string) => {
    const startOrder = ideas.length;
    const items = titles.map((title, i) => ({
      title,
      createdBy,
      order: startOrder + i,
    }));
    await createIdeasBatch(projectId, items);
    await refresh();
  };

  return { ideas, loading, refresh, addIdea, bulkAddIdeas, editIdea, removeIdea };
}
