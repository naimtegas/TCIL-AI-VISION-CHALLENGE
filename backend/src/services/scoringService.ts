export interface SessionScoreRecord {
  completedMissionIds: string[];
  hintUsedMissionIds: string[];
  missionScores: Record<string, number>;
  totalScore: number;
  totalMissionsInDifficulty: number;
  bonusAwarded: boolean;
}

export class ScoringService {
  /**
   * Calculates score for a mission attempt safely.
   */
  public static calculateMissionScore(isSuccess: boolean, hintUsed: boolean): number {
    if (!isSuccess) return 0;
    return hintUsed ? 70 : 100;
  }

  /**
   * Computes session total score, preventing duplicate mission scoring and applying completion bonus.
   */
  public static computeSessionTotal(
    completedMissionScores: Record<string, number>,
    totalMissionsInDifficulty: number
  ): { totalScore: number; bonusAwarded: boolean; completedCount: number } {
    let baseSum = 0;
    const completedIds = Object.keys(completedMissionScores);

    for (const id of completedIds) {
      baseSum += completedMissionScores[id] || 0;
    }

    const isAllCompleted = completedIds.length >= totalMissionsInDifficulty && totalMissionsInDifficulty > 0;
    const bonus = isAllCompleted ? 200 : 0;

    return {
      totalScore: baseSum + bonus,
      bonusAwarded: isAllCompleted,
      completedCount: completedIds.length,
    };
  }
}
