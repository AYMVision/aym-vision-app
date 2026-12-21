import { describe, it, expect, beforeEach } from 'vitest';
import { aggregateDimensionScoresForProfileId, RECENT_PER_DIMENSION } from '../storyScoreAggregator';
import type { StoredItemResponse } from '../storyResponseStore';
import type { ItemScore, StoryDimensionId } from '../../types/measurementTypes';

const PID = 'p1';

function resp(i: number, dimension: StoryDimensionId, score: ItemScore): StoredItemResponse {
  return {
    itemId: `item${i}`,
    courseId: 's1e01',
    chapterId: 's1e01c01',
    chapterIndex0: 0,
    dimension,
    indicatorId: 'privacy_protect',
    selectedOptionId: 'a',
    score,
    timestamp: new Date(Date.UTC(2026, 11, 1, 10, i)).toISOString(),
  };
}

function store(list: StoredItemResponse[]) {
  localStorage.setItem(`aym_p_${PID}__aym_story_v02_item_responses`, JSON.stringify(list));
}

describe('Entwicklungsbereiche: nur die letzten 5 Antworten je Bereich', () => {
  beforeEach(() => localStorage.clear());

  it('N ist 5', () => {
    expect(RECENT_PER_DIMENSION).toBe(5);
  });

  it('frühe unsichere Antworten bremsen nicht mehr – es zählt der aktuelle Stand', () => {
    // 5 frühe Antworten mit 0 Punkten, danach 5 mit 3 Punkten
    const list = [
      ...[0, 1, 2, 3, 4].map((i) => resp(i, 'judgement', 0)),
      ...[5, 6, 7, 8, 9].map((i) => resp(i, 'judgement', 3)),
    ];
    store(list);
    const [ds] = aggregateDimensionScoresForProfileId(PID);
    expect(ds.avgScore).toBe(3);
    expect(ds.level).toBe('frequent');
    expect(ds.count).toBe(5);
    expect(ds.totalCount).toBe(10);
  });

  it('Reihenfolge nach Zeitpunkt, nicht nach Speicherreihenfolge', () => {
    const list = [
      ...[5, 6, 7, 8, 9].map((i) => resp(i, 'perspective', 3)),
      ...[0, 1, 2, 3, 4].map((i) => resp(i, 'perspective', 0)),
    ];
    store(list);
    expect(aggregateDimensionScoresForProfileId(PID)[0].avgScore).toBe(3);
  });

  it('weniger als 5 Antworten: alle zählen; Bereiche getrennt', () => {
    store([resp(0, 'responsibility', 1), resp(1, 'responsibility', 2), resp(2, 'self_regulation', 3)]);
    const scores = aggregateDimensionScoresForProfileId(PID);
    const r = scores.find((s) => s.dimension === 'responsibility')!;
    expect(r.count).toBe(2);
    expect(r.avgScore).toBe(1.5);
    expect(scores.find((s) => s.dimension === 'self_regulation')!.avgScore).toBe(3);
  });
});
