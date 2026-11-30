import { describe, it, expect } from 'vitest';
import { ScoringService } from '../src/services/scoringService.js';

describe('ScoringService', () => {
  it('calculates full points for standard completion', () => {
    expect(ScoringService.calculateMissionScore(true, false)).toBe(100);
  });

  it('calculates 70 points when hint was accessed', () => {
    expect(ScoringService.calculateMissionScore(true, true)).toBe(70);
  });

  it('awards 0 points on failed or inconclusive attempts without deducting', () => {
    expect(ScoringService.calculateMissionScore(false, false)).toBe(0);
    expect(ScoringService.calculateMissionScore(false, true)).toBe(0);
  });

  it('awards completion bonus of +200 points when all missions in a set are completed', () => {
    const scores = {
      'exp-01-writing': 100,
      'exp-02-red': 70,
      'exp-03-bottle': 100,
      'exp-04-round': 100,
      'exp-05-reading': 100,
    };

    const result = ScoringService.computeSessionTotal(scores, 5);
    // Base: 100 + 70 + 100 + 100 + 100 = 470. With +200 bonus = 670
    expect(result.totalScore).toBe(670);
    expect(result.bonusAwarded).toBe(true);
    expect(result.completedCount).toBe(5);
  });

  it('does not award completion bonus if not all missions are completed', () => {
    const scores = {
      'exp-01-writing': 100,
      'exp-02-red': 100,
      'exp-03-bottle': 100,
    };

    const result = ScoringService.computeSessionTotal(scores, 5);
    expect(result.totalScore).toBe(300);
    expect(result.bonusAwarded).toBe(false);
    expect(result.completedCount).toBe(3);
  });

  it('prevents duplicate scoring for the same mission through dictionary keys', () => {
    const scores: Record<string, number> = {};
    // First solve: 100 pts
    scores['exp-01-writing'] = 100;
    // Attempt duplicate solve: preserves 100 pts without doubling
    scores['exp-01-writing'] = Math.max(scores['exp-01-writing'], 70);

    const result = ScoringService.computeSessionTotal(scores, 5);
    expect(result.totalScore).toBe(100);
    expect(result.completedCount).toBe(1);
  });
});
