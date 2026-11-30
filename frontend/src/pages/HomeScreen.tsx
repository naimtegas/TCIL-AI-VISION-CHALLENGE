import React from 'react';
import { ScannerVisual } from '../components/ScannerVisual';
import { Play, HelpCircle, Trophy, CheckCircle2, Award, ArrowRight } from 'lucide-react';
import type { Difficulty } from '../types';
import tegasLogo from '../assets/tegas-logo.png';

interface HomeScreenProps {
  onStartChallenge: () => void;
  onOpenHowItWorks: () => void;
  onOpenLeaderboard: () => void;
  sessionScore: number;
  completedMissionsCount: number;
  currentDifficulty: Difficulty | null;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onStartChallenge,
  onOpenHowItWorks,
  onOpenLeaderboard,
  sessionScore,
  completedMissionsCount,
  currentDifficulty,
}) => {
  return (
    <div className="w-full flex-1 flex flex-col items-center justify-center px-4 py-8 md:py-12 max-w-6xl mx-auto font-sans">
      {/* Official TEGAS Institution Header Banner */}
      <div className="w-full flex flex-col sm:flex-row items-center justify-between p-4 bg-white border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] mb-8 gap-4">
        <div className="flex items-center gap-3">
          <img
            src={tegasLogo}
            alt="TEGAS - Tabung Ekonomi Gagasan Anak Bumiputera Sarawak"
            className="h-12 w-auto object-contain shrink-0"
          />
          <div className="border-l-2 border-[#0A0A0A] pl-3">
            <div className="font-black text-sm uppercase text-[#0A0A0A] tracking-tight">
              TABUNG EKONOMI GAGASAN ANAK BUMIPUTERA SARAWAK
            </div>
            <div className="text-xs text-slate-600 font-bold uppercase tracking-wider">
              STEM EXHIBITION & EDUCATIONAL PROGRAMME
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="px-3 py-1 bg-[#E31B23] text-white font-bold uppercase">
            SARAWAK STEM
          </span>
          <span className="px-3 py-1 bg-[#FFD100] text-[#0A0A0A] font-black border border-[#0A0A0A]">
            KIOSK ONLINE
          </span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-10">
        {/* Left Column: Educational Pitch */}
        <div className="lg:col-span-7 text-left">
          <div className="inline-block px-2.5 py-1 bg-[#FFD100] border-2 border-[#0A0A0A] text-[#0A0A0A] font-mono text-xs font-black uppercase tracking-wider mb-3">
            INTERACTIVE VISION EXPLORATION
          </div>

          <h1 className="text-4xl sm:text-5xl font-black text-[#0A0A0A] tracking-tight leading-none mb-3">
            TEGAS AI VISION CHALLENGE
          </h1>

          <p className="text-xl sm:text-2xl font-bold text-[#E31B23] mb-4">
            "Can you teach AI to see the world?"
          </p>

          <p className="text-sm md:text-base text-slate-700 mb-8 max-w-xl leading-relaxed">
            Complete interactive missions, discover everyday objects, and find out how artificial
            intelligence understands what it sees. Show everyday objects to the webcam and explore
            how computer vision interprets colors, shapes, and features!
          </p>

          {/* 3 Primary Action Buttons - TEGAS Institutional Style */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-8 font-mono">
            <button
              type="button"
              onClick={onStartChallenge}
              className="px-6 py-4 bg-[#E31B23] hover:bg-[#c9151c] text-white font-black text-sm tracking-wider uppercase border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] flex items-center justify-center gap-2 cursor-pointer transition-none active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0px_#0A0A0A]"
            >
              <Play className="w-4 h-4 fill-current text-white" />
              <span>START CHALLENGE</span>
              <ArrowRight className="w-4 h-4 text-white" />
            </button>

            <button
              type="button"
              onClick={onOpenHowItWorks}
              className="px-5 py-4 bg-[#FFD100] hover:bg-[#e6bd00] border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] text-[#0A0A0A] font-black text-sm tracking-wider uppercase flex items-center justify-center gap-2 cursor-pointer transition-none active:translate-x-0.5 active:translate-y-0.5"
            >
              <HelpCircle className="w-4 h-4 text-[#0A0A0A]" />
              <span>HOW IT WORKS</span>
            </button>

            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="px-5 py-4 bg-white hover:bg-slate-100 border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] text-[#0A0A0A] font-black text-sm tracking-wider uppercase flex items-center justify-center gap-2 cursor-pointer transition-none active:translate-x-0.5 active:translate-y-0.5"
            >
              <Trophy className="w-4 h-4 text-[#FFD100] fill-[#FFD100]" />
              <span>LEADERBOARD</span>
            </button>
          </div>
        </div>

        {/* Right Column: Clean TEGAS Optical Scanner Visual */}
        <div className="lg:col-span-5 flex justify-center">
          <ScannerVisual />
        </div>
      </div>

      {/* 3 Session Indicators - Crisp Institutional Cards */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono">
        {/* Indicator 1 */}
        <div className="bg-white border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] p-4 flex items-center gap-3">
          <div className="w-12 h-12 bg-[#00A8B5] text-white border-2 border-[#0A0A0A] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] text-slate-600 font-bold uppercase">MISSIONS SOLVED</div>
            <div className="text-2xl font-black text-[#0A0A0A]">
              {completedMissionsCount}
            </div>
            <div className="text-[10px] text-[#00A8B5] font-bold">CURRENT SESSION</div>
          </div>
        </div>

        {/* Indicator 2 */}
        <div className="bg-[#FFD100] border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] p-4 flex items-center gap-3">
          <div className="w-12 h-12 bg-white text-[#0A0A0A] border-2 border-[#0A0A0A] flex items-center justify-center shrink-0">
            <Award className="w-6 h-6 text-[#E31B23]" />
          </div>
          <div>
            <div className="text-[10px] text-[#0A0A0A] font-black uppercase">POINTS EARNED</div>
            <div className="text-2xl font-black text-[#0A0A0A]">
              {sessionScore} <span className="text-xs">PTS</span>
            </div>
            <div className="text-[10px] text-[#E31B23] font-bold">+200 COMPLETION BONUS</div>
          </div>
        </div>

        {/* Indicator 3 */}
        <div className="bg-white border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] p-4 flex items-center gap-3">
          <div className="w-12 h-12 bg-[#E31B23] text-white border-2 border-[#0A0A0A] flex items-center justify-center shrink-0">
            <span className="font-black text-sm">LVL</span>
          </div>
          <div>
            <div className="text-[10px] text-slate-600 font-bold uppercase">CHALLENGE TIER</div>
            <div className="text-xl font-black text-[#0A0A0A] uppercase">
              {currentDifficulty || 'EXPLORER'}
            </div>
            <div className="text-[10px] text-slate-600 font-bold">
              {currentDifficulty ? 'ACTIVE TIER' : 'STANDBY'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
