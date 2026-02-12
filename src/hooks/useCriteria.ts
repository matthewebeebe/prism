"use client";

import { useState, useEffect, useCallback } from "react";
import {
  getCriteria,
  createCriterion as createCriterionFn,
  createCriteriaBatch,
  updateCriterion as updateCriterionFn,
  deleteCriterion as deleteCriterionFn,
} from "@/lib/firestore";
import type { Criterion } from "@/types";

export function useCriteria(projectId: string) {
  const [criteria, setCriteria] = useState<Criterion[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const data = await getCriteria(projectId);
    setCriteria(data);
  }, [projectId]);

  useEffect(() => {
    setLoading(true);
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const addCriterion = async (title: string, description: string | null, createdBy: string) => {
    const order = criteria.length;
    const id = await createCriterionFn(projectId, { title, description, createdBy, order });
    await refresh();
    return id;
  };

  const editCriterion = async (
    criterionId: string,
    data: Partial<Pick<Criterion, "title" | "description" | "weight">>
  ) => {
    await updateCriterionFn(projectId, criterionId, data);
    await refresh();
  };

  const removeCriterion = async (criterionId: string) => {
    await deleteCriterionFn(projectId, criterionId);
    await refresh();
  };

  const bulkAddCriteria = async (titles: string[], createdBy: string) => {
    const startOrder = criteria.length;
    const items = titles.map((title, i) => ({
      title,
      createdBy,
      order: startOrder + i,
    }));
    await createCriteriaBatch(projectId, items);
    await refresh();
  };

  return { criteria, loading, refresh, addCriterion, bulkAddCriteria, editCriterion, removeCriterion };
}
