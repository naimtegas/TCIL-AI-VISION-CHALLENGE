import type { LeaderboardEntry } from '../types';

const STORAGE_KEY = 'tegas_ai_vision_leaderboard_v1';

export function getLeaderboardEntries(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultLeaderboard();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.sort((a, b) => b.score - a.score || b.accuracy - a.accuracy || a.timeTakenSeconds - b.timeTakenSeconds);
    }
  } catch (err) {
    console.error('Failed to load leaderboard from localStorage', err);
  }
  return getDefaultLeaderboard();
}

export function saveLeaderboardEntry(entry: Omit<LeaderboardEntry, 'id' | 'date'>): LeaderboardEntry {
  const current = getLeaderboardEntries();
  const newEntry: LeaderboardEntry = {
    ...entry,
    id: `entry-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    date: new Date().toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
  };

  const updated = [...current, newEntry].sort(
    (a, b) => b.score - a.score || b.accuracy - a.accuracy || a.timeTakenSeconds - b.timeTakenSeconds
  );

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated.slice(0, 50)));
  } catch (err) {
    console.error('Failed to save entry to localStorage', err);
  }

  return newEntry;
}

export function clearLeaderboard(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error('Failed to clear leaderboard', err);
  }
}

function getDefaultLeaderboard(): LeaderboardEntry[] {
  return [
    {
      id: 'default-1',
      nickname: 'SarawakSTEM_Pro',
      score: 700,
      difficulty: 'innovator',
      missionsCompleted: 5,
      totalMissions: 5,
      accuracy: 100,
      timeTakenSeconds: 142,
      date: 'Exhibition Demo',
    },
    {
      id: 'default-2',
      nickname: 'CyberExplorer99',
      score: 670,
      difficulty: 'explorer',
      missionsCompleted: 5,
      totalMissions: 5,
      accuracy: 100,
      timeTakenSeconds: 118,
      date: 'Exhibition Demo',
    },
    {
      id: 'default-3',
      nickname: 'KuchingRobotics',
      score: 640,
      difficulty: 'inventor',
      missionsCompleted: 5,
      totalMissions: 5,
      accuracy: 85,
      timeTakenSeconds: 165,
      date: 'Exhibition Demo',
    },
  ];
}
