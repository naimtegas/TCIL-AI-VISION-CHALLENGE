import React, { useState, useEffect, useMemo } from 'react';
import type { Difficulty, Mission, InferenceEngine } from './types';
import { MISSIONS } from './data/missionsData';
import { checkBackendHealth } from './services/api';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HowItWorksModal } from './components/HowItWorksModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { HomeScreen } from './pages/HomeScreen';
import { DifficultySelectionScreen } from './pages/DifficultySelectionScreen';
import { ChallengeGameScreen } from './pages/ChallengeGameScreen';
import { RoleplayGameScreen } from './pages/RoleplayGameScreen';
import { ResultsScreen } from './pages/ResultsScreen';

type Page = 'home' | 'difficulty' | 'game' | 'roleplay' | 'results';

export const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('explorer');
  const [currentMissionIndex, setCurrentMissionIndex] = useState<number>(0);

  // Inference Engine Mode: 'cloud' (VLM API) vs 'local' (In-browser TensorFlow.js)
  const [engine, setEngine] = useState<InferenceEngine>('cloud');

  // Scoring and Game Session State
  const [sessionScore, setSessionScore] = useState<number>(0);
  const [completedMissionIds, setCompletedMissionIds] = useState<string[]>([]);
  const [hintUsedMissionIds, setHintUsedMissionIds] = useState<string[]>([]);
  const [missionScores, setMissionScores] = useState<Record<string, number>>({});
  const [attemptsCount, setAttemptsCount] = useState<number>(0);
  const [sessionStartTime, setSessionStartTime] = useState<number>(Date.now());
  const [timeTakenSeconds, setTimeTakenSeconds] = useState<number>(0);

  // Modals
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);

  // AI Mode: Demo mode toggle
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);

  // Check backend health & live AI status on mount
  useEffect(() => {
    checkBackendHealth().then((status) => {
      if (status && status.aiProvider) {
        // If the backend has a live AI key configured, default to Live AI, else Demo Mode
        setIsDemoMode(!status.aiProvider.isLiveConfigured);
      }
    });
  }, []);

  // Filter missions for selected difficulty
  const activeMissions: Mission[] = useMemo(() => {
    return MISSIONS.filter((m) => m.difficulty === selectedDifficulty);
  }, [selectedDifficulty]);

  // Start new challenge session
  const handleSelectDifficulty = (difficulty: Difficulty) => {
    setSelectedDifficulty(difficulty);
    setCurrentMissionIndex(0);
    setCompletedMissionIds([]);
    setHintUsedMissionIds([]);
    setMissionScores({});
    setSessionScore(0);
    setAttemptsCount(0);
    setSessionStartTime(Date.now());
    setCurrentPage('game');
  };

  // Handle successful mission completion
  const handleMissionSuccess = (
    missionId: string,
    pointsAwarded: number,
    hintUsed: boolean
  ) => {
    setAttemptsCount((prev) => prev + 1);

    if (!completedMissionIds.includes(missionId)) {
      const nextCompleted = [...completedMissionIds, missionId];
      setCompletedMissionIds(nextCompleted);

      if (hintUsed && !hintUsedMissionIds.includes(missionId)) {
        setHintUsedMissionIds([...hintUsedMissionIds, missionId]);
      }

      const nextScores = { ...missionScores, [missionId]: pointsAwarded };
      setMissionScores(nextScores);

      // Compute total with bonus if all 5 completed
      let sum = 0;
      Object.values(nextScores).forEach((val) => (sum += val));
      const bonus = nextCompleted.length >= activeMissions.length ? 200 : 0;
      setSessionScore(sum + bonus);
    }
  };

  // Next Mission
  const handleNextMission = () => {
    if (currentMissionIndex < activeMissions.length - 1) {
      setCurrentMissionIndex((prev) => prev + 1);
    } else {
      handleFinishGame();
    }
  };

  // Finish challenge and view results
  const handleFinishGame = () => {
    const elapsed = Math.max(1, Math.round((Date.now() - sessionStartTime) / 1000));
    setTimeTakenSeconds(elapsed);
    setCurrentPage('results');
  };

  // Play Again (replay same difficulty)
  const handlePlayAgain = () => {
    handleSelectDifficulty(selectedDifficulty);
  };

  // Track live roleplay progress for Navbar telemetry
  const [roleplayScore, setRoleplayScore] = useState<number>(0);
  const [roleplayRoundsCompleted, setRoleplayRoundsCompleted] = useState<number>(0);

  const handleStartRoleplay = () => {
    setRoleplayScore(0);
    setRoleplayRoundsCompleted(0);
    setCurrentPage('roleplay');
  };

  // Return to Home
  const handleReturnHome = () => {
    setCurrentPage('home');
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#F4F6F9] text-[#0A0A0A] font-sans selection:bg-[#FFD100] selection:text-black">
      {/* Navigation Header */}
      <Navbar
        score={currentPage === 'roleplay' ? roleplayScore : sessionScore}
        completedMissionsCount={
          currentPage === 'roleplay' ? roleplayRoundsCompleted : completedMissionIds.length
        }
        currentDifficulty={
          currentPage === 'roleplay'
            ? 'roleplay'
            : currentPage === 'game' || currentPage === 'results'
            ? selectedDifficulty
            : null
        }
        onOpenHowItWorks={() => setIsHowItWorksOpen(true)}
        onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
        onGoHome={handleReturnHome}
        engine={engine}
        onToggleEngine={(eng) => setEngine(eng)}
      />

      {/* Main Screen Content */}
      <main className="flex-1 flex flex-col">
        {currentPage === 'home' && (
          <HomeScreen
            onStartChallenge={() => setCurrentPage('difficulty')}
            onStartRoleplay={handleStartRoleplay}
            onOpenHowItWorks={() => setIsHowItWorksOpen(true)}
            onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
            sessionScore={sessionScore}
            completedMissionsCount={completedMissionIds.length}
            currentDifficulty={selectedDifficulty}
          />
        )}

        {currentPage === 'difficulty' && (
          <DifficultySelectionScreen
            onSelectDifficulty={handleSelectDifficulty}
            onBackToHome={handleReturnHome}
          />
        )}

        {currentPage === 'game' && (
          <ChallengeGameScreen
            missions={activeMissions}
            currentMissionIndex={currentMissionIndex}
            score={sessionScore}
            completedMissionIds={completedMissionIds}
            hintUsedMissionIds={hintUsedMissionIds}
            isDemoMode={isDemoMode}
            onMissionSuccess={handleMissionSuccess}
            onNextMission={handleNextMission}
            onBackToDifficulty={() => setCurrentPage('difficulty')}
            onFinishGame={handleFinishGame}
            engine={engine}
          />
        )}

        {currentPage === 'roleplay' && (
          <RoleplayGameScreen
            isDemoMode={isDemoMode}
            onBackHome={handleReturnHome}
            onScoreUpdate={(xp, rounds) => {
              setRoleplayScore(xp);
              setRoleplayRoundsCompleted(rounds);
            }}
          />
        )}

        {currentPage === 'results' && (
          <ResultsScreen
            score={sessionScore}
            totalMissions={activeMissions.length}
            completedMissionsCount={completedMissionIds.length}
            attemptsCount={Math.max(attemptsCount, completedMissionIds.length)}
            timeTakenSeconds={timeTakenSeconds}
            difficulty={selectedDifficulty}
            onPlayAgain={handlePlayAgain}
            onChangeDifficulty={() => setCurrentPage('difficulty')}
            onReturnHome={handleReturnHome}
          />
        )}
      </main>

      {/* Footer */}
      <Footer
        isDemoMode={isDemoMode}
        onToggleDemoMode={() => setIsDemoMode((prev) => !prev)}
      />

      {/* Modals */}
      <HowItWorksModal
        isOpen={isHowItWorksOpen}
        onClose={() => setIsHowItWorksOpen(false)}
      />

      <LeaderboardModal
        isOpen={isLeaderboardOpen}
        onClose={() => setIsLeaderboardOpen(false)}
      />
    </div>
  );
};

export default App;
