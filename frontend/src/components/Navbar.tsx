import React from 'react';
import { Trophy, HelpCircle, CheckCircle2, Award, Cpu, Cloud } from 'lucide-react';
import type { Difficulty, InferenceEngine } from '../types';
import tegasLogo from '../assets/tegas-logo.png';

interface NavbarProps {
  score: number;
  completedMissionsCount: number;
  currentDifficulty: Difficulty | null;
  isDemoMode: boolean;
  onToggleDemoMode: () => void;
  onOpenHowItWorks: () => void;
  onOpenLeaderboard: () => void;
  onGoHome: () => void;
  engine: InferenceEngine;
  onToggleEngine: (engine: InferenceEngine) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  score,
  completedMissionsCount,
  currentDifficulty,
  isDemoMode,
  onToggleDemoMode,
  onOpenHowItWorks,
  onOpenLeaderboard,
  onGoHome,
  engine,
  onToggleEngine,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-[#0A0A0A] bg-white font-sans shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Official TEGAS Logo Branding */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-3 text-left cursor-pointer group"
        >
          <img
            src={tegasLogo}
            alt="TEGAS - Tabung Ekonomi Gagasan Anak Bumiputera Sarawak"
            className="h-10 md:h-12 w-auto object-contain shrink-0"
          />
          <div className="hidden sm:block border-l-2 border-[#0A0A0A] pl-3">
            <div className="flex items-center gap-2 leading-none">
              <span className="font-black text-[#0A0A0A] text-sm md:text-base tracking-tight uppercase">
                AI VISION CHALLENGE
              </span>
              <span className="text-[10px] px-1.5 py-0.5 bg-[#E31B23] text-white font-bold tracking-wider uppercase">
                STEM
              </span>
            </div>
            <div className="text-[10px] text-slate-600 font-bold tracking-wider mt-0.5 uppercase">
              SARAWAK EXHIBITION
            </div>
          </div>
        </button>

        {/* Telemetry Readouts (Center) */}
        <div className="hidden md:flex items-center gap-2 text-xs font-mono">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F8FAFC] border-2 border-[#0A0A0A] text-[#0A0A0A] font-bold">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#00A8B5]" />
            <span>SOLVED: <strong>{completedMissionsCount}</strong></span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FFD100] border-2 border-[#0A0A0A] text-[#0A0A0A] font-black">
            <Award className="w-3.5 h-3.5" />
            <span>SCORE: {score} PTS</span>
          </div>

          {currentDifficulty && (
            <div className="px-2.5 py-1.5 bg-white border-2 border-[#E31B23] text-[#E31B23] font-black uppercase">
              TIER: {currentDifficulty}
            </div>
          )}
        </div>

        {/* Right Tools */}
        <div className="flex items-center gap-1.5 md:gap-2 font-mono">
          {/* Dual Engine Selector: Local In-Browser (Instant) vs Cloud API */}
          <button
            type="button"
            onClick={() => onToggleEngine(engine === 'local' ? 'cloud' : 'local')}
            title={
              engine === 'local'
                ? 'Local Edge Model active (Instant ~20ms). Click to switch to Cloud VLM.'
                : 'Cloud API active (Deep reasoning). Click to switch to Local In-Browser.'
            }
            className={`px-2.5 py-1.5 text-xs font-black border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] flex items-center gap-1.5 cursor-pointer transition-none ${
              engine === 'local'
                ? 'bg-[#00A8B5] text-white hover:bg-[#00929e]'
                : 'bg-[#E31B23] text-white hover:bg-[#c9151c]'
            }`}
          >
            {engine === 'local' ? (
              <>
                <Cpu className="w-3.5 h-3.5 text-white" />
                <span>[ENGINE: LOCAL ⚡]</span>
              </>
            ) : (
              <>
                <Cloud className="w-3.5 h-3.5 text-white" />
                <span>[ENGINE: CLOUD ☁]</span>
              </>
            )}
          </button>

          {/* Mode Toggle Button */}
          <button
            type="button"
            onClick={onToggleDemoMode}
            title={isDemoMode ? 'Switch to Live AI' : 'Switch to Demo Simulation'}
            className={`px-2 py-1.5 text-xs font-bold border-2 border-[#0A0A0A] flex items-center gap-1 cursor-pointer transition-none ${
              isDemoMode
                ? 'bg-[#FFD100] text-[#0A0A0A]'
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span className={`w-1.5 h-1.5 ${isDemoMode ? 'bg-[#0A0A0A]' : 'bg-[#E31B23]'}`} />
            <span className="hidden sm:inline">{isDemoMode ? 'DEMO' : 'LIVE'}</span>
          </button>

          {/* Guide Button */}
          <button
            type="button"
            onClick={onOpenHowItWorks}
            className="px-2.5 py-1.5 bg-white hover:bg-slate-100 border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] text-[#0A0A0A] text-xs font-bold flex items-center gap-1 cursor-pointer transition-none"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#00A8B5]" />
            <span className="hidden sm:inline">GUIDE</span>
          </button>

          {/* Leaderboard Button */}
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="px-2.5 py-1.5 bg-white hover:bg-slate-100 border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] text-[#0A0A0A] text-xs font-bold flex items-center gap-1 cursor-pointer transition-none"
          >
            <Trophy className="w-3.5 h-3.5 text-[#FFD100] fill-[#FFD100]" />
            <span className="hidden sm:inline">RANKS</span>
          </button>
        </div>
      </div>
    </header>
  );
};
