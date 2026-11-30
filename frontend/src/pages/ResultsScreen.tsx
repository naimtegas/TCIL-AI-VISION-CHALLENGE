import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import type { Difficulty } from '../types';
import { saveLeaderboardEntry } from '../services/leaderboardStorage';
import {
  Trophy,
  RotateCcw,
  Compass,
  Home,
  CheckCircle2,
  Clock,
  Award,
  UserCheck,
} from 'lucide-react';
import tegasLogo from '../assets/tegas-logo.png';

interface ResultsScreenProps {
  score: number;
  totalMissions: number;
  completedMissionsCount: number;
  attemptsCount: number;
  timeTakenSeconds: number;
  difficulty: Difficulty;
  onPlayAgain: () => void;
  onChangeDifficulty: () => void;
  onReturnHome: () => void;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  score,
  totalMissions,
  completedMissionsCount,
  attemptsCount,
  timeTakenSeconds,
  difficulty,
  onPlayAgain,
  onChangeDifficulty,
  onReturnHome,
}) => {
  const [nickname, setNickname] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    try {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.5 },
        colors: ['#E31B23', '#FFD100', '#00A8B5', '#0A0A0A'],
      });
    } catch (e) {
      // Fallback
    }
  }, []);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}M ${rem}S`;
  };

  const accuracy =
    attemptsCount > 0
      ? Math.min(100, Math.round((completedMissionsCount / Math.max(attemptsCount, completedMissionsCount)) * 100))
      : 100;

  const isAllCompleted = completedMissionsCount >= totalMissions;

  const handleSaveToLeaderboard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim() || isSaved) return;

    saveLeaderboardEntry({
      nickname: nickname.trim(),
      score,
      difficulty,
      missionsCompleted: completedMissionsCount,
      totalMissions,
      accuracy,
      timeTakenSeconds,
    });

    setIsSaved(true);
  };

  return (
    <div className="w-full flex-1 flex flex-col items-center justify-center px-4 py-8 max-w-3xl mx-auto font-sans text-[#0A0A0A]">
      {/* Header with TEGAS Logo */}
      <div className="w-full flex items-center justify-between p-4 bg-white border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] mb-6">
        <div className="flex items-center gap-3">
          <img
            src={tegasLogo}
            alt="TEGAS"
            className="h-10 w-auto object-contain shrink-0"
          />
          <div className="border-l-2 border-[#0A0A0A] pl-3">
            <div className="text-[10px] font-mono text-[#E31B23] font-black uppercase tracking-widest">
              TEGAS STEM REPORT
            </div>
            <h1 className="text-xl md:text-2xl font-black text-[#0A0A0A] uppercase tracking-tight">
              MISSION EVALUATION COMPLETE
            </h1>
          </div>
        </div>

        <span className="px-2.5 py-1 bg-[#FFD100] border border-[#0A0A0A] text-xs font-mono font-bold uppercase">
          OFFICIAL SCORE
        </span>
      </div>

      {/* Main Score & Telemetry Box */}
      <div className="w-full bg-white p-6 border-2 border-[#0A0A0A] shadow-[6px_6px_0px_#0A0A0A] relative mb-6">
        {/* Score Section */}
        <div className="flex flex-col items-center justify-center py-4 border-b-2 border-slate-200 mb-6 text-center">
          <div className="w-14 h-14 bg-[#FFD100] border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] flex items-center justify-center text-[#0A0A0A] mb-2">
            <Trophy className="w-8 h-8" />
          </div>
          <div className="text-xs font-mono text-slate-600 font-bold uppercase tracking-widest mb-1">
            FINAL SCORE EARNED
          </div>
          <div className="text-5xl md:text-6xl font-black text-[#E31B23] font-mono tracking-tight">
            {score} <span className="text-2xl text-[#0A0A0A]">PTS</span>
          </div>

          {isAllCompleted && (
            <div className="mt-3 px-3 py-1 bg-[#FFD100] border-2 border-[#0A0A0A] text-[#0A0A0A] text-xs font-mono font-bold flex items-center gap-1.5 shadow-[2px_2px_0px_#0A0A0A]">
              <Award className="w-4 h-4 text-[#E31B23]" />
              <span>INCLUDES +200 ALL-MISSION COMPLETION BONUS!</span>
            </div>
          )}
        </div>

        {/* Telemetry Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 font-mono text-xs">
          <div className="p-3 bg-[#F8FAFC] border-2 border-[#0A0A0A] text-center">
            <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">MISSIONS</div>
            <div className="text-lg font-black text-[#0A0A0A] flex items-center justify-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-[#00A8B5]" />
              <span>{completedMissionsCount} / {totalMissions}</span>
            </div>
          </div>

          <div className="p-3 bg-[#F8FAFC] border-2 border-[#0A0A0A] text-center">
            <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">ACCURACY</div>
            <div className="text-lg font-black text-[#00A8B5]">
              {accuracy}%
            </div>
          </div>

          <div className="p-3 bg-[#F8FAFC] border-2 border-[#0A0A0A] text-center">
            <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">TIME TAKEN</div>
            <div className="text-lg font-black text-[#0A0A0A] flex items-center justify-center gap-1">
              <Clock className="w-4 h-4 text-[#E31B23]" />
              <span>{formatTime(timeTakenSeconds)}</span>
            </div>
          </div>

          <div className="p-3 bg-[#F8FAFC] border-2 border-[#0A0A0A] text-center">
            <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">TIER</div>
            <div className="text-base font-black text-[#0A0A0A] uppercase">
              {difficulty}
            </div>
          </div>
        </div>

        {/* Nickname Entry Form */}
        <div className="border-t-2 border-slate-200 pt-5 font-mono">
          {!isSaved ? (
            <form onSubmit={handleSaveToLeaderboard} className="flex flex-col sm:flex-row items-center gap-2">
              <input
                type="text"
                placeholder="Enter participant nickname (e.g. Student_01)"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                maxLength={20}
                className="w-full flex-1 px-3 py-2.5 bg-[#F8FAFC] border-2 border-[#0A0A0A] text-[#0A0A0A] placeholder-slate-400 text-xs focus:outline-none focus:bg-white"
              />
              <button
                type="submit"
                disabled={!nickname.trim()}
                className="w-full sm:w-auto px-6 py-2.5 bg-[#0A0A0A] hover:bg-[#E31B23] text-white font-bold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-40 shrink-0 border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] transition-none"
              >
                RECORD SCORE
              </button>
            </form>
          ) : (
            <div className="p-3 bg-[#F0FDF4] border-2 border-[#00A8B5] text-[#00A8B5] text-xs flex items-center justify-center gap-2 font-bold uppercase shadow-[2px_2px_0px_#00A8B5]">
              <UserCheck className="w-4 h-4" />
              <span>SCORE RECORDED FOR "{nickname}"!</span>
            </div>
          )}
          <div className="text-[10px] text-slate-500 text-center mt-2 font-medium">
            * Scores recorded locally for exhibition kiosk leaderboard.
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-3 font-mono">
        <button
          type="button"
          onClick={onPlayAgain}
          className="w-full sm:w-auto px-6 py-3.5 bg-[#E31B23] hover:bg-[#c9151c] text-white font-black text-xs uppercase tracking-wider border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] flex items-center justify-center gap-2 cursor-pointer transition-none active:translate-x-0.5 active:translate-y-0.5"
        >
          <RotateCcw className="w-4 h-4" />
          <span>PLAY AGAIN</span>
        </button>

        <button
          type="button"
          onClick={onChangeDifficulty}
          className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-100 border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] text-[#0A0A0A] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-none active:translate-x-0.5 active:translate-y-0.5"
        >
          <Compass className="w-4 h-4 text-[#00A8B5]" />
          <span>CHANGE TIER</span>
        </button>

        <button
          type="button"
          onClick={onReturnHome}
          className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-100 border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] text-[#0A0A0A] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-none active:translate-x-0.5 active:translate-y-0.5"
        >
          <Home className="w-4 h-4 text-slate-600" />
          <span>MAIN MENU</span>
        </button>
      </div>
    </div>
  );
};
