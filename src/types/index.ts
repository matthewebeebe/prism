import { Timestamp } from "firebase/firestore";

// ─── Core Entities ───────────────────────────────────────────

export interface User {
  uid: string;
  email: string;
  displayName: string;
  createdAt: Timestamp;
  projectIds: string[];
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  ownerId: string;
  memberIds: string[];
  inviteCode: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Idea {
  id: string;
  title: string;
  description: string | null;
  tags: string[];
  createdBy: string;
  order: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Criterion {
  id: string;
  title: string;
  description: string | null;
  weight: number;
  createdBy: string;
  order: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Score {
  id: string; // composite: userId_ideaId_criterionId
  ideaId: string;
  criterionId: string;
  userId: string;
  value: number; // 1-5
  updatedAt: Timestamp;
}

// ─── Computed Types (Matrix View) ────────────────────────────

export interface CellData {
  ideaId: string;
  criterionId: string;
  scores: number[];
  mean: number;
  variance: number;
  stddev: number;
  userScore: number | null;
  highDisagreement: boolean;
}

export interface MatrixData {
  ideas: Idea[];
  criteria: Criterion[];
  cells: Map<string, CellData>; // key: `${ideaId}_${criterionId}`
  ideaAverages: Map<string, number>;
  criterionAverages: Map<string, number>;
}

export interface ClusterOrder {
  ideaOrder: string[];
  criterionOrder: string[];
  ideaClusters: number[];
  criteriaClusters: number[];
}

// ─── UI State Types ──────────────────────────────────────────

export type SortMode = "default" | "avg-desc" | "avg-asc" | "disagreement";
export type ViewMode = "matrix" | "disagreement" | "individual";

export interface FilterConfig {
  topN: number | null;
  minCriterionAvg: number | null;
  hideFullAgreement: boolean;
}

// ─── Helpers ─────────────────────────────────────────────────

export function cellKey(ideaId: string, criterionId: string): string {
  return `${ideaId}_${criterionId}`;
}

export function scoreDocId(
  userId: string,
  ideaId: string,
  criterionId: string
): string {
  return `${userId}_${ideaId}_${criterionId}`;
}
