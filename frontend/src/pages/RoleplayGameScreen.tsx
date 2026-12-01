import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import type {
  RoleplayBadge,
  RoleplayPoseEvaluation,
  RoleplayQuizEvaluation,
  RoleplayScenario,
} from '../types';
import { pickRoleplayDeck } from '../data/roleplayScenarios';
import { evaluateFingerQuiz, evaluateRoleplayPose } from '../services/roleplayVisionService';
import {
  playCountdownTick,
  playGentleRetry,
  playShutterSound,
  playSuccessChime,
  playVictoryFanfare,
} from '../services/soundEffects';
import { saveLeaderboardEntry } from '../services/leaderboardStorage';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  Eye,
  Flame,
  Hand,
  Home,
  RotateCcw,
  Sparkles,
  Timer,
  Trophy,
  Upload,
  UserCheck,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';

interface RoleplayGameScreenProps {
  isDemoMode: boolean;
  onBackHome: () => void;
  onScoreUpdate: (totalXp: number, roundsCompleted: number) => void;
}

type CaptureTarget = 'pose' | 'quiz';

export const RoleplayGameScreen: React.FC<RoleplayGameScreenProps> = ({
  isDemoMode,
  onBackHome,
  onScoreUpdate,
}) => {
  const [deck, setDeck] = useState<RoleplayScenario[]>(() => pickRoleplayDeck(5));
  const [roundIdx, setRoundIdx] = useState(0);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [roundsWon, setRoundsWon] = useState(0);
  const [actingScores, setActingScores] = useState<number[]>([]);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [mysterySolved, setMysterySolved] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [startTime, setStartTime] = useState(() => Date.now());
  const [isFinished, setIsFinished] = useState(false);

  // Per-round state
  const [poseEval, setPoseEval] = useState<RoleplayPoseEvaluation | null>(null);
  const [quizEval, setQuizEval] = useState<RoleplayQuizEvaluation | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Camera & countdown state
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [frozenFrame, setFrozenFrame] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [countdownTarget, setCountdownTarget] = useState<CaptureTarget>('pose');

  // Results leaderboard state
  const [nickname, setNickname] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  const currentScenario = deck[roundIdx];
  const isFinale = roundIdx === deck.length - 1;
  const isLastRound = roundIdx >= deck.length - 1;

  const fireConfetti = useCallback((count = 75) => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    try {
      confetti({
        particleCount: count,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#E31B23', '#FFD100', '#00A8B5', '#0A0A0A'],
      });
    } catch {
      // ignore confetti failures
    }
  }, []);

  const stopCamera = useCallback(() => {
    setStream((prev) => {
      if (prev) prev.getTracks().forEach((t) => t.stop());
      return null;
    });
    setIsCameraActive(false);
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Webcam API not available in this browser. Use Photo Upload below.');
      return;
    }
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      setStream(media);
      setIsCameraActive(true);
    } catch {
      setCameraError('Could not access webcam. Allow camera permissions or use Photo Upload.');
      setIsCameraActive(false);
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream, isFinished]);

  const grabFrame = useCallback((): string | null => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.videoWidth === 0 || video.videoHeight === 0) return null;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.85);
  }, []);

  const submitCapturedImage = useCallback(
    async (base64Image: string, target: CaptureTarget) => {
      if (isAnalyzing) return;
      setFrozenFrame(base64Image);
      setIsAnalyzing(true);
      setErrorMsg(null);

      try {
        if (target === 'pose') {
          const result = await evaluateRoleplayPose({
            image: base64Image,
            scenario: currentScenario,
            demoMode: isDemoMode,
          });
          setPoseEval(result);

          if (result.matched) {
            const nextStreak = streak + 1;
            const multiplier = isFinale ? 2 : 1;
            const basePoints = Math.max(50, result.actingScore);
            const streakBonus = (nextStreak - 1) * 20;
            const gained = (basePoints + streakBonus) * multiplier;

            const nextXp = xp + gained;
            const nextWon = roundsWon + 1;

            setXp(nextXp);
            setStreak(nextStreak);
            setBestStreak((b) => Math.max(b, nextStreak));
            setRoundsWon(nextWon);
            setActingScores((prev) => [...prev, result.actingScore]);
            if (currentScenario.variation === 'mystery') setMysterySolved(true);

            onScoreUpdate(nextXp, nextWon);
            if (soundEnabled) playSuccessChime(nextStreak);
            fireConfetti(70);
          } else {
            setStreak(0);
            if (soundEnabled) playGentleRetry();
          }
        } else {
          const quizResult = await evaluateFingerQuiz({
            image: base64Image,
            scenario: currentScenario,
            demoMode: isDemoMode,
          });
          setQuizEval(quizResult);

          if (quizResult.fingersDetected !== 0) {
            if (quizResult.isCorrect) {
              const bonus = isFinale ? 100 : 50;
              const nextXp = xp + bonus;
              setXp(nextXp);
              setQuizCorrectCount((c) => c + 1);
              onScoreUpdate(nextXp, roundsWon);
              if (soundEnabled) playSuccessChime(streak + 1);
              fireConfetti(50);
            } else if (soundEnabled) {
              playGentleRetry();
            }
          } else if (soundEnabled) {
            playGentleRetry();
          }
        }
      } catch (err: any) {
        setErrorMsg(err.message || 'Vision analysis failed. Please try again.');
      } finally {
        setIsAnalyzing(false);
      }
    },
    [
      currentScenario,
      fireConfetti,
      isAnalyzing,
      isDemoMode,
      isFinale,
      onScoreUpdate,
      roundsWon,
      soundEnabled,
      streak,
      xp,
    ]
  );

  // Countdown timer effect
  useEffect(() => {
    if (countdown === null) return;
    if (countdown > 0) {
      if (soundEnabled) playCountdownTick(false);
      const timer = setTimeout(() => setCountdown((c) => (c !== null ? c - 1 : null)), 950);
      return () => clearTimeout(timer);
    }

    // countdown === 0 -> snap!
    setCountdown(null);
    if (soundEnabled) playShutterSound();
    const frame = grabFrame();
    if (frame) {
      submitCapturedImage(frame, countdownTarget);
    } else {
      setErrorMsg('Camera frame not ready yet. Make sure webcam is active or upload a photo.');
    }
  }, [countdown, countdownTarget, grabFrame, soundEnabled, submitCapturedImage]);

  const handleStartCountdown = (target: CaptureTarget) => {
    if (isAnalyzing || countdown !== null) return;
    setFrozenFrame(null);
    setErrorMsg(null);
    if (target === 'pose') setPoseEval(null);
    setCountdownTarget(target);
    setCountdown(3);
  };

  const handleSnapNow = (target: CaptureTarget) => {
    if (isAnalyzing || countdown !== null) return;
    if (soundEnabled) playShutterSound();
    const frame = grabFrame();
    if (frame) {
      submitCapturedImage(frame, target);
    } else {
      setErrorMsg('Camera frame not ready. Use Photo Upload if no webcam is connected.');
    }
  };

  const handleManualQuizTap = (choice: 1 | 2) => {
    if (quizEval && quizEval.fingersDetected !== 0) return;
    const isCorrect = choice === currentScenario.quizCorrectOption;
    setQuizEval({
      fingersDetected: choice,
      isCorrect,
      characterReaction: isCorrect
        ? `Spot on! Option ${choice}: ${currentScenario.quizExplanation}`
        : `Not quite! The right answer is Option ${currentScenario.quizCorrectOption}: ${currentScenario.quizExplanation}`,
    });

    if (isCorrect) {
      const bonus = isFinale ? 100 : 50;
      const nextXp = xp + bonus;
      setXp(nextXp);
      setQuizCorrectCount((c) => c + 1);
      onScoreUpdate(nextXp, roundsWon);
      if (soundEnabled) playSuccessChime(streak + 1);
      fireConfetti(45);
    } else if (soundEnabled) {
      playGentleRetry();
    }
  };

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === 'string') {
        const target: CaptureTarget = poseEval?.matched && !quizEval?.isCorrect ? 'quiz' : 'pose';
        submitCapturedImage(result, target);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleNextRound = () => {
    setPoseEval(null);
    setQuizEval(null);
    setFrozenFrame(null);
    setErrorMsg(null);

    if (isLastRound) {
      setIsFinished(true);
      if (soundEnabled) playVictoryFanfare();
      fireConfetti(120);
    } else {
      setRoundIdx((i) => i + 1);
    }
  };

  const handlePlayAgain = () => {
    setDeck(pickRoleplayDeck(5));
    setRoundIdx(0);
    setXp(0);
    setStreak(0);
    setBestStreak(0);
    setRoundsWon(0);
    setActingScores([]);
    setQuizCorrectCount(0);
    setMysterySolved(false);
    setPoseEval(null);
    setQuizEval(null);
    setFrozenFrame(null);
    setErrorMsg(null);
    setNickname('');
    setIsSaved(false);
    setStartTime(Date.now());
    setIsFinished(false);
    onScoreUpdate(0, 0);
  };

  const handleSaveScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim() || isSaved) return;
    const elapsed = Math.max(1, Math.round((Date.now() - startTime) / 1000));
    const avgActing =
      actingScores.length > 0
        ? Math.round(actingScores.reduce((a, b) => a + b, 0) / actingScores.length)
        : 0;
    saveLeaderboardEntry({
      nickname: nickname.trim(),
      score: xp,
      difficulty: 'roleplay',
      missionsCompleted: roundsWon,
      totalMissions: deck.length,
      accuracy: avgActing,
      timeTakenSeconds: elapsed,
    });
    setIsSaved(true);
  };

  const unlockedBadges: RoleplayBadge[] = [];
  if (actingScores.some((s) => s >= 90)) {
    unlockedBadges.push({
      id: 'oscar-face',
      emoji: '🎭',
      title: 'Oscar-Level Reaction',
      description: 'Scored 90%+ on a facial & gesture acting pose.',
    });
  }
  if (mysterySolved) {
    unlockedBadges.push({
      id: 'mystery-mime',
      emoji: '🕵️',
      title: 'Mystery Mime',
      description: 'Made the AI guess your secret science reaction!',
    });
  }
  if (quizCorrectCount >= 3) {
    unlockedBadges.push({
      id: 'bio-brainiac',
      emoji: '🧠',
      title: 'Bio-Quiz Brainiac',
      description: 'Answered 3+ science follow-up quizzes right.',
    });
  }
  if (bestStreak >= 3) {
    unlockedBadges.push({
      id: 'hot-streak',
      emoji: '🔥',
      title: 'Unstoppable Streak',
      description: 'Nailed 3+ rounds in a row on the first pose.',
    });
  }
  if (unlockedBadges.length === 0) {
    unlockedBadges.push({
      id: 'lab-explorer',
      emoji: '🔬',
      title: 'Science Actor',
      description: 'Explored human reflexes & physics with AI Vision!',
    });
  }

  if (isFinished) {
    const avgActing =
      actingScores.length > 0
        ? Math.round(actingScores.reduce((a, b) => a + b, 0) / actingScores.length)
        : 0;

    return (
      <div className="w-full flex-1 flex flex-col items-center justify-center px-4 py-8 max-w-4xl mx-auto font-sans">
        <div className="w-full bg-white border-2 border-[#0A0A0A] shadow-[6px_6px_0px_#0A0A0A] p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#0A0A0A] pb-4 mb-6">
            <div>
              <div className="inline-block px-2.5 py-0.5 bg-[#FFD100] border border-[#0A0A0A] font-mono text-xs font-black uppercase mb-2">
                SCIENCE ROLEPLAY COMPLETE
              </div>
              <h1 className="text-3xl font-black uppercase tracking-tight">
                LAB PERFORMANCE REPORT
              </h1>
            </div>
            <div className="px-5 py-3 bg-[#E31B23] text-white border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] font-mono text-center">
              <div className="text-[10px] font-bold uppercase">TOTAL SCIENCE XP</div>
              <div className="text-3xl font-black">{xp}</div>
            </div>
          </div>

          {/* Key Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 font-mono">
            <div className="p-3 bg-[#F8FAFC] border-2 border-[#0A0A0A]">
              <div className="text-[10px] text-slate-600 font-bold uppercase">ROUNDS CLEARED</div>
              <div className="text-2xl font-black">
                {roundsWon}/{deck.length}
              </div>
            </div>
            <div className="p-3 bg-[#F8FAFC] border-2 border-[#0A0A0A]">
              <div className="text-[10px] text-slate-600 font-bold uppercase">ACTING AVG</div>
              <div className="text-2xl font-black text-[#00A8B5]">{avgActing}%</div>
            </div>
            <div className="p-3 bg-[#F8FAFC] border-2 border-[#0A0A0A]">
              <div className="text-[10px] text-slate-600 font-bold uppercase">QUIZ CORRECT</div>
              <div className="text-2xl font-black">
                {quizCorrectCount}/{deck.length}
              </div>
            </div>
            <div className="p-3 bg-[#FFD100] border-2 border-[#0A0A0A]">
              <div className="text-[10px] font-bold uppercase">BEST STREAK</div>
              <div className="text-2xl font-black">🔥 {bestStreak}x</div>
            </div>
          </div>

          {/* Unlocked Badges */}
          <div className="mb-6">
            <h2 className="font-mono text-xs font-black uppercase tracking-wider text-slate-600 mb-3">
              UNLOCKED SCIENCE ACTOR BADGES
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {unlockedBadges.map((b) => (
                <div
                  key={b.id}
                  className="p-3 bg-[#FFFBEB] border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] flex items-center gap-3"
                >
                  <span className="text-2xl" aria-hidden="true">
                    {b.emoji}
                  </span>
                  <div>
                    <div className="font-black text-sm uppercase">{b.title}</div>
                    <div className="text-xs text-slate-700">{b.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Save to Leaderboard */}
          {!isSaved ? (
            <form
              onSubmit={handleSaveScore}
              className="p-4 bg-[#F8FAFC] border-2 border-[#0A0A0A] mb-6"
            >
              <label
                htmlFor="rp-nickname"
                className="block font-mono text-xs font-black uppercase mb-2"
              >
                ENTER YOUR NAME FOR THE BOOTH LEADERBOARD:
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="rp-nickname"
                  type="text"
                  maxLength={20}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="e.g. Aiman / Team Nova"
                  required
                  className="flex-1 px-3 py-2.5 bg-white border-2 border-[#0A0A0A] text-sm font-bold focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#00A8B5] hover:bg-[#00929e] text-white border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] font-mono text-xs font-black uppercase cursor-pointer flex items-center justify-center gap-2"
                >
                  <Trophy className="w-4 h-4" />
                  <span>SAVE SCORE</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="p-3.5 bg-[#00A8B5] text-white border-2 border-[#0A0A0A] font-mono text-xs font-black uppercase flex items-center gap-2 mb-6">
              <UserCheck className="w-4 h-4" />
              <span>SCORE SAVED TO EXHIBITION LEADERBOARD!</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 font-mono">
            <button
              type="button"
              onClick={handlePlayAgain}
              className="flex-1 px-5 py-3.5 bg-[#E31B23] hover:bg-[#c9151c] text-white border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] font-black text-xs uppercase cursor-pointer flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>PLAY NEW SHUFFLED DECK</span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="px-5 py-3.5 bg-white hover:bg-slate-100 text-[#0A0A0A] border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] font-black text-xs uppercase cursor-pointer flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" />
              <span>HOME</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col px-4 py-5 max-w-7xl mx-auto font-sans">
      <canvas ref={canvasRef} className="hidden" />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleUploadFile}
        className="hidden"
      />

      {/* Top Progress Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 mb-5 border-b-2 border-[#0A0A0A] pb-3 text-xs font-mono">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onBackHome();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] font-bold uppercase cursor-pointer hover:bg-slate-100"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#E31B23]" />
            <span>HOME</span>
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] font-bold uppercase cursor-pointer hover:bg-slate-100"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#00A8B5]" />
                <span>SOUND ON</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                <span>SOUND MUTED</span>
              </>
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {streak >= 2 && (
            <span className="px-2.5 py-1 bg-[#FFD100] border-2 border-[#0A0A0A] font-black flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-[#E31B23]" />
              <span>STREAK {streak}x</span>
            </span>
          )}
          <span className="px-2.5 py-1 bg-[#0A0A0A] text-white font-black">
            XP: {xp}
          </span>
          <div className="flex items-center gap-1.5 ml-1">
            {deck.map((sc, idx) => (
              <div
                key={sc.id}
                className={`h-3 border border-[#0A0A0A] ${
                  idx === roundIdx
                    ? 'w-9 bg-[#E31B23]'
                    : idx < roundIdx
                    ? 'w-5 bg-[#FFD100]'
                    : 'w-5 bg-slate-200'
                }`}
                title={`Round ${idx + 1}: ${sc.title}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 2-Column Interactive Workspace */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Character Story, Reaction Feedback & Science Explanation */}
        <div className="lg:col-span-5 min-w-0 space-y-4">
          {/* Scenario Card */}
          <div className="bg-white border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#0A0A0A] pb-3 mb-4 font-mono">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 bg-[#E31B23] text-white text-xs font-black uppercase">
                  ROUND {roundIdx + 1}/{deck.length}
                </span>
                {currentScenario.variation === 'mystery' && (
                  <span className="px-2.5 py-1 bg-[#FFD100] text-[#0A0A0A] border border-[#0A0A0A] text-xs font-black uppercase">
                    🕵️ AI GUESSES!
                  </span>
                )}
                {isFinale && (
                  <span className="px-2.5 py-1 bg-[#00A8B5] text-white border border-[#0A0A0A] text-xs font-black uppercase">
                    ⚡ 2X XP FINALE
                  </span>
                )}
              </div>
              <span className="text-[11px] font-bold text-slate-600 uppercase">
                {currentScenario.scienceDomain}
              </span>
            </div>

            {/* Character Speaker */}
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 bg-[#FFD100] border-2 border-[#0A0A0A] flex items-center justify-center text-2xl shrink-0">
                <span aria-hidden="true">{currentScenario.emoji}</span>
              </div>
              <div>
                <div className="font-mono text-[11px] font-black uppercase text-[#00A8B5]">
                  {currentScenario.characterName} • {currentScenario.characterRole}
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-[#0A0A0A] leading-tight">
                  {currentScenario.title}
                </h1>
              </div>
            </div>

            <p className="text-sm sm:text-base font-medium text-slate-800 leading-relaxed mb-4">
              “{currentScenario.promptStory}”
            </p>

            <div className="p-3 bg-[#F8FAFC] border-2 border-[#0A0A0A] text-xs">
              <span className="font-mono font-black uppercase text-[#E31B23] mr-1.5">
                POSE GUIDE:
              </span>
              <span className="font-medium text-slate-700">{currentScenario.poseCue}</span>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 bg-[#FFF1F2] border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] text-xs font-bold text-[#E31B23]"
            >
              {errorMsg}
            </div>
          )}

          {/* AI Reaction & Science Lesson */}
          {poseEval && (
            <div className="bg-white border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] p-5 space-y-4">
              <div
                className={`p-3.5 border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] flex items-center justify-between gap-3 ${
                  poseEval.matched
                    ? 'bg-[#00A8B5] text-white'
                    : 'bg-[#FFD100] text-[#0A0A0A]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {poseEval.matched ? (
                    <CheckCircle2 className="w-6 h-6 shrink-0" />
                  ) : (
                    <XCircle className="w-6 h-6 shrink-0 text-[#E31B23]" />
                  )}
                  <div>
                    <div className="font-black text-sm uppercase">
                      {poseEval.matched
                        ? currentScenario.variation === 'mystery'
                          ? 'AI GUESSED YOUR REACTION!'
                          : 'AWESOME ACTING!'
                        : 'STRIKE A BIGGER POSE!'}
                    </div>
                    <p className="text-xs font-medium opacity-95">{poseEval.characterReaction}</p>
                  </div>
                </div>
                <div className="px-3 py-1.5 bg-white text-[#0A0A0A] border-2 border-[#0A0A0A] font-mono font-black text-base shrink-0">
                  {poseEval.actingScore}%
                </div>
              </div>

              {/* What AI Saw */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 bg-[#F8FAFC] border border-[#0A0A0A]">
                  <div className="font-mono text-[10px] font-black text-[#E31B23] uppercase flex items-center gap-1 mb-1">
                    <Eye className="w-3 h-3" />
                    <span>FACE DETECTED</span>
                  </div>
                  <div className="font-medium text-slate-800">{poseEval.expressionSeen}</div>
                </div>
                <div className="p-2.5 bg-[#F8FAFC] border border-[#0A0A0A]">
                  <div className="font-mono text-[10px] font-black text-[#00A8B5] uppercase flex items-center gap-1 mb-1">
                    <Hand className="w-3 h-3" />
                    <span>GESTURE DETECTED</span>
                  </div>
                  <div className="font-medium text-slate-800">{poseEval.gestureSeen}</div>
                </div>
              </div>

              {/* Why Humans Make That Face */}
              {poseEval.matched ? (
                <>
                  <div className="p-4 bg-[#FFFBEB] border-2 border-[#0A0A0A]">
                    <div className="flex items-center gap-1.5 font-mono text-xs font-black uppercase text-[#E31B23] mb-1.5">
                      <BookOpen className="w-4 h-4" />
                      <span>{currentScenario.scienceTitle}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
                      {currentScenario.scienceExplanation}
                    </p>
                  </div>

                  {/* Follow-Up Finger Bio-Quiz */}
                  <div className="p-4 bg-[#F8FAFC] border-2 border-[#0A0A0A] space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-black uppercase text-[#00A8B5] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>BONUS BIO-QUIZ (+{isFinale ? 100 : 50} XP)</span>
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-[#0A0A0A]">
                      {currentScenario.quizQuestion}
                    </p>

                    <div className="grid grid-cols-1 gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => handleManualQuizTap(1)}
                        disabled={Boolean(quizEval && quizEval.fingersDetected !== 0)}
                        className="p-2.5 bg-white hover:bg-amber-50 border-2 border-[#0A0A0A] text-left font-bold flex items-center gap-2 cursor-pointer disabled:cursor-default"
                      >
                        <span className="px-2 py-0.5 bg-[#FFD100] border border-[#0A0A0A] font-mono font-black">
                          ☝️ 1
                        </span>
                        <span>{currentScenario.quizOption1}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleManualQuizTap(2)}
                        disabled={Boolean(quizEval && quizEval.fingersDetected !== 0)}
                        className="p-2.5 bg-white hover:bg-amber-50 border-2 border-[#0A0A0A] text-left font-bold flex items-center gap-2 cursor-pointer disabled:cursor-default"
                      >
                        <span className="px-2 py-0.5 bg-[#FFD100] border border-[#0A0A0A] font-mono font-black">
                          ✌️ 2
                        </span>
                        <span>{currentScenario.quizOption2}</span>
                      </button>
                    </div>

                    {!quizEval || quizEval.fingersDetected === 0 ? (
                      <button
                        type="button"
                        onClick={() => handleStartCountdown('quiz')}
                        disabled={isAnalyzing || countdown !== null || !isCameraActive}
                        className="w-full py-2.5 bg-[#0A0A0A] hover:bg-slate-800 text-white border-2 border-[#0A0A0A] font-mono text-xs font-black uppercase cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        <Hand className="w-4 h-4 text-[#FFD100]" />
                        <span>3-2-1 ANSWER WITH 1 OR 2 FINGERS</span>
                      </button>
                    ) : null}

                    {quizEval && (
                      <div
                        className={`p-3 border-2 border-[#0A0A0A] text-xs font-bold ${
                          quizEval.fingersDetected === 0
                            ? 'bg-[#FFD100] text-[#0A0A0A]'
                            : quizEval.isCorrect
                            ? 'bg-[#00A8B5] text-white'
                            : 'bg-[#FFF1F2] text-[#E31B23]'
                        }`}
                      >
                        {quizEval.characterReaction}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleNextRound}
                    className="w-full py-3.5 bg-[#E31B23] hover:bg-[#c9151c] text-white border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] font-mono text-sm font-black uppercase cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>{isLastRound ? 'VIEW FINAL LAB REPORT' : 'NEXT SCIENCE SCENARIO'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <div className="p-3 bg-[#FFFBEB] border border-[#0A0A0A] text-xs font-medium text-slate-700">
                  <strong className="font-mono uppercase text-[#E31B23]">TIP: </strong>
                  {poseEval.coachingTip}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Sticky Webcam Stage & Countdown */}
        <div className="lg:col-span-7 min-w-0 lg:sticky lg:top-20 space-y-4">
          <div className="relative w-full aspect-[16/10] bg-[#0A0A0A] border-4 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] overflow-clip flex flex-col justify-between">
            {/* Mirror preview for natural acting */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
            />

            {frozenFrame && (
              <img
                src={frozenFrame}
                alt="Captured reaction frame"
                className="absolute inset-0 w-full h-full object-cover scale-x-[-1] z-10"
              />
            )}

            {/* Top HUD */}
            <div className="relative z-20 w-full bg-white/95 border-b-2 border-[#0A0A0A] px-3 py-1.5 flex items-center justify-between text-[11px] font-mono">
              <span className="font-black text-[#E31B23] flex items-center gap-1.5">
                <span className={`w-2 h-2 ${frozenFrame ? 'bg-[#FFD100]' : 'bg-[#E31B23]'}`} />
                {frozenFrame ? 'POSE CAPTURED' : isCameraActive ? 'LIVE STAGE CAM' : 'CAMERA STANDBY'}
              </span>
              <span className="font-bold text-slate-700 truncate max-w-[240px]">
                {currentScenario.emoji} {currentScenario.title}
              </span>
            </div>

            {/* Countdown / Analyzing Center Overlay */}
            <div
              aria-live="polite"
              className="relative z-20 flex-1 flex items-center justify-center pointer-events-none p-4"
            >
              {countdown !== null && (
                <div className="bg-[#FFD100] border-4 border-[#0A0A0A] shadow-[6px_6px_0px_#0A0A0A] px-8 py-5 text-center">
                  <div className="font-mono text-xs font-black uppercase tracking-widest mb-1">
                    {countdownTarget === 'quiz' ? 'HOLD 1 OR 2 FINGERS!' : 'STRIKE THE POSE!'}
                  </div>
                  <div className="text-6xl font-black text-[#E31B23] leading-none">
                    {countdown > 0 ? countdown : 'SNAP!'}
                  </div>
                </div>
              )}

              {isAnalyzing && (
                <div className="bg-[#0A0A0A] text-white border-2 border-white px-5 py-3 font-mono text-xs sm:text-sm font-black uppercase shadow-[4px_4px_0px_#E31B23]">
                  AI ANALYZING FACE & GESTURE...
                </div>
              )}

              {cameraError && !frozenFrame && !isCameraActive && (
                <div className="bg-white border-2 border-[#0A0A0A] p-4 max-w-sm text-center pointer-events-auto">
                  <p className="text-xs font-bold text-slate-800 mb-3">{cameraError}</p>
                  <div className="flex items-center justify-center gap-2 font-mono text-xs">
                    <button
                      type="button"
                      onClick={startCamera}
                      className="px-3 py-1.5 bg-[#00A8B5] text-white border border-[#0A0A0A] font-black uppercase cursor-pointer"
                    >
                      RETRY CAM
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 bg-[#FFD100] text-[#0A0A0A] border border-[#0A0A0A] font-black uppercase cursor-pointer"
                    >
                      UPLOAD PHOTO
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Prompt Strip */}
            <div className="relative z-20 w-full bg-white/95 border-t-2 border-[#0A0A0A] px-3 py-2 text-xs font-mono flex items-center justify-between gap-2">
              <span className="font-bold text-slate-700 truncate">
                {poseEval?.matched
                  ? 'Answer the Bonus Bio-Quiz on the left or advance!'
                  : 'Use both face expression & hands for top acting score'}
              </span>
              <Award className="w-4 h-4 text-[#E31B23] shrink-0" />
            </div>
          </div>

          {/* Primary Camera Action Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
            <button
              type="button"
              onClick={() => handleStartCountdown('pose')}
              disabled={isAnalyzing || countdown !== null || !isCameraActive}
              className="sm:col-span-2 py-4 px-5 bg-[#E31B23] hover:bg-[#c9151c] text-white border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] font-black text-sm uppercase cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Timer className="w-5 h-5" />
              <span>{poseEval && !poseEval.matched ? 'RETRY 3-2-1 POSE!' : '3-2-1 STRIKE THE POSE!'}</span>
            </button>

            <div className="grid grid-cols-2 sm:grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => handleSnapNow('pose')}
                disabled={isAnalyzing || countdown !== null || !isCameraActive}
                className="py-2.5 px-3 bg-[#FFD100] hover:bg-[#e6bd00] text-[#0A0A0A] border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] font-black text-xs uppercase cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Camera className="w-4 h-4" />
                <span>SNAP NOW</span>
              </button>

              {frozenFrame ? (
                <button
                  type="button"
                  onClick={() => setFrozenFrame(null)}
                  className="py-2 px-3 bg-white hover:bg-slate-100 text-[#0A0A0A] border-2 border-[#0A0A0A] font-bold text-xs uppercase cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>LIVE VIEW</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isAnalyzing}
                  className="py-2 px-3 bg-white hover:bg-slate-100 text-[#0A0A0A] border-2 border-[#0A0A0A] font-bold text-xs uppercase cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>UPLOAD</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
