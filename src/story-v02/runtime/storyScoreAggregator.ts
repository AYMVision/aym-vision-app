// src/story-v02/runtime/storyScoreAggregator.ts

import { loadItemResponses, loadItemResponsesForProfileId } from './storyResponseStore';
import type { StoredItemResponse } from './storyResponseStore';
import type { StoryDimensionId } from '../types/measurementTypes';

export type DimensionLevel = 'growing' | 'visible' | 'frequent';

export type DimensionScore = {
  dimension: StoryDimensionId;
  /** Anzahl der Antworten, die in den Durchschnitt eingehen (höchstens RECENT_PER_DIMENSION) */
  count: number;
  /** Alle bisherigen Antworten in diesem Bereich */
  totalCount: number;
  avgScore: number;
  level: DimensionLevel;
};

/**
 * Pro Entwicklungsbereich zählen nur die letzten N Antworten. So zeigt die Auswertung
 * den aktuellen Stand – frühe, unsichere Antworten bremsen ein Kind nicht dauerhaft.
 */
export const RECENT_PER_DIMENSION = 5;

function scoreToLevel(avg: number): DimensionLevel {
  if (avg >= 2.5) return 'frequent';
  if (avg >= 1.5) return 'visible';
  return 'growing';
}

function time(r: StoredItemResponse): number {
  const t = Date.parse(r.timestamp);
  return Number.isNaN(t) ? 0 : t;
}

function computeDimensionScores(responses: StoredItemResponse[]): DimensionScore[] {
  const byDimension: Partial<Record<StoryDimensionId, StoredItemResponse[]>> = {};

  for (const r of responses) {
    (byDimension[r.dimension] ??= []).push(r);
  }

  return (Object.entries(byDimension) as [StoryDimensionId, StoredItemResponse[]][])
    .map(([dimension, all]) => {
      // älteste zuerst (stabil bei gleichem Zeitpunkt) → die letzten N nehmen
      const recent = [...all].sort((a, b) => time(a) - time(b)).slice(-RECENT_PER_DIMENSION);
      const avgScore = recent.reduce((sum, r) => sum + r.score, 0) / recent.length;
      return {
        dimension,
        count: recent.length,
        totalCount: all.length,
        avgScore,
        level: scoreToLevel(avgScore),
      };
    })
    .sort((a, b) => b.avgScore - a.avgScore);
}

export function aggregateDimensionScores(): DimensionScore[] {
  return computeDimensionScores(loadItemResponses());
}

export function aggregateDimensionScoresForProfileId(profileId: string): DimensionScore[] {
  return computeDimensionScores(loadItemResponsesForProfileId(profileId));
}

export function totalItemResponseCount(): number {
  return loadItemResponses().length;
}

export function totalItemResponseCountForProfileId(profileId: string): number {
  return loadItemResponsesForProfileId(profileId).length;
}
