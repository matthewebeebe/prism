import type { MatrixData, ClusterOrder } from "@/types";
import { cellKey } from "@/types";
import { mean, zScore, pearsonCorrelation } from "./statistics";

/**
 * Compute hierarchical clustering of ideas and criteria.
 * Returns reordered IDs for both dimensions.
 */
export function computeClusterOrder(matrixData: MatrixData): ClusterOrder {
  const { ideas, criteria, cells } = matrixData;
  const ideaIds = ideas.map((i) => i.id);
  const criterionIds = criteria.map((c) => c.id);

  // Need at least 2 items in each dimension for clustering
  if (ideaIds.length < 2 || criterionIds.length < 2) {
    return {
      ideaOrder: ideaIds,
      criterionOrder: criterionIds,
      ideaClusters: ideaIds.map((_, i) => i),
      criteriaClusters: criterionIds.map((_, i) => i),
    };
  }

  // Step 1: Build score matrix (ideas × criteria) using mean scores
  const matrix: number[][] = [];
  for (const ideaId of ideaIds) {
    const row: number[] = [];
    for (const criterionId of criterionIds) {
      const cell = cells.get(cellKey(ideaId, criterionId));
      row.push(cell && cell.scores.length > 0 ? cell.mean : NaN);
    }
    matrix.push(row);
  }

  // Fill NaN with column mean
  for (let c = 0; c < criterionIds.length; c++) {
    const colValues = matrix.map((row) => row[c]).filter((v) => !isNaN(v));
    const colMean = colValues.length > 0 ? mean(colValues) : 3; // default to middle of scale
    for (let r = 0; r < ideaIds.length; r++) {
      if (isNaN(matrix[r][c])) {
        matrix[r][c] = colMean;
      }
    }
  }

  // Step 2: Z-score normalize per column
  const normalized = zScoreNormalize(matrix);

  // Step 3: Cluster ideas (rows)
  const ideaDistMatrix = correlationDistanceMatrix(normalized);
  const ideaOrder = hierarchicalClusterOrder(ideaDistMatrix);
  const orderedIdeaIds = ideaOrder.map((i) => ideaIds[i]);

  // Step 4: Cluster criteria (columns) - transpose and repeat
  const transposed = transpose(normalized);
  const criteriaDistMatrix = correlationDistanceMatrix(transposed);
  const criteriaOrder = hierarchicalClusterOrder(criteriaDistMatrix);
  const orderedCriterionIds = criteriaOrder.map((i) => criterionIds[i]);

  return {
    ideaOrder: orderedIdeaIds,
    criterionOrder: orderedCriterionIds,
    ideaClusters: [],
    criteriaClusters: [],
  };
}

function zScoreNormalize(matrix: number[][]): number[][] {
  if (matrix.length === 0) return [];
  const numCols = matrix[0].length;
  const result = matrix.map((row) => [...row]);

  for (let c = 0; c < numCols; c++) {
    const colValues = matrix.map((row) => row[c]);
    const m = mean(colValues);
    const stddevVal = Math.sqrt(
      colValues.reduce((sum, v) => sum + (v - m) ** 2, 0) / colValues.length
    );

    for (let r = 0; r < matrix.length; r++) {
      result[r][c] = zScore(colValues[r], m, stddevVal);
    }
  }

  return result;
}

function correlationDistanceMatrix(matrix: number[][]): number[][] {
  const n = matrix.length;
  const dist: number[][] = Array.from({ length: n }, () =>
    new Array(n).fill(0)
  );

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const corr = pearsonCorrelation(matrix[i], matrix[j]);
      const d = 1 - corr;
      dist[i][j] = d;
      dist[j][i] = d;
    }
  }

  return dist;
}

function transpose(matrix: number[][]): number[][] {
  if (matrix.length === 0) return [];
  const rows = matrix.length;
  const cols = matrix[0].length;
  const result: number[][] = Array.from({ length: cols }, () =>
    new Array(rows).fill(0)
  );
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      result[c][r] = matrix[r][c];
    }
  }
  return result;
}

/**
 * Simple agglomerative hierarchical clustering (average linkage).
 * Returns leaf indices in dendrogram traversal order.
 * This is a lightweight implementation that avoids the ml-hclust dependency
 * for environments where it may not be available, while still producing
 * correct results for small matrices (typical MVP scale: <50 items).
 */
function hierarchicalClusterOrder(distMatrix: number[][]): number[] {
  const n = distMatrix.length;
  if (n <= 1) return [0];
  if (n === 2) return [0, 1];

  // Each cluster is a list of original indices
  type Cluster = number[];
  let clusters: Cluster[] = Array.from({ length: n }, (_, i) => [i]);

  // Working distance matrix (mutable copy)
  const dist = distMatrix.map((row) => [...row]);

  while (clusters.length > 1) {
    // Find the closest pair
    let minDist = Infinity;
    let minI = 0;
    let minJ = 1;

    for (let i = 0; i < clusters.length; i++) {
      for (let j = i + 1; j < clusters.length; j++) {
        if (dist[i][j] < minDist) {
          minDist = dist[i][j];
          minI = i;
          minJ = j;
        }
      }
    }

    // Merge clusters minI and minJ (average linkage)
    const merged = [...clusters[minI], ...clusters[minJ]];

    // Compute new distances (average linkage: average of all pairwise distances)
    const newDists: number[] = [];
    for (let k = 0; k < clusters.length; k++) {
      if (k === minI || k === minJ) {
        newDists.push(0);
        continue;
      }
      // Average linkage: weighted average based on cluster sizes
      const sizeI = clusters[minI].length;
      const sizeJ = clusters[minJ].length;
      const avgDist =
        (dist[minI][k] * sizeI + dist[minJ][k] * sizeJ) / (sizeI + sizeJ);
      newDists.push(avgDist);
    }

    // Remove minJ first (larger index), then replace minI with merged
    clusters.splice(minJ, 1);
    clusters[minI] = merged;

    // Update distance matrix: remove minJ row/col, update minI row/col
    // Remove row/col at minJ
    dist.splice(minJ, 1);
    for (const row of dist) {
      row.splice(minJ, 1);
    }

    // Update distances for the merged cluster at minI
    for (let k = 0; k < dist.length; k++) {
      if (k === minI) continue;
      // Recalculate using newDists (accounting for index shift from removal)
      const origK = k < minJ ? k : k; // no shift needed since we already removed
      const newDistIdx = k < minJ ? k : k + 1; // account for removed minJ in original newDists
      const d = newDists[newDistIdx] ?? newDists[k];
      dist[minI][k] = d;
      dist[k][minI] = d;
    }
  }

  return clusters[0];
}
