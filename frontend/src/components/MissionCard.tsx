import React, { useState } from 'react';
import type { Mission } from '../types';
import { Award, ChevronDown, ChevronUp, AlertCircle, HelpCircle } from 'lucide-react';

interface MissionCardProps {
  mission: Mission;
  currentMissionIndex: number;
  totalMissions: number;
  hintUsed: boolean;
  onUseHint: () => void;
}

export const MissionCard: React.FC<MissionCardProps> = ({
  mission,
  currentMissionIndex,
  totalMissions,
  hintUsed,
  onUseHint,
}) => {
  const [showHintConfirm, setShowHintConfirm] = useState(false);
  const [isHintExpanded, setIsHintExpanded] = useState(false);

  const handleRevealHint = () => {
    onUseHint();
    setIsHintExpanded(true);
    setShowHintConfirm(false);
  };

  const pointsAvailable = hintUsed ? 70 : mission.points;

  return (
    <div className="w-full bg-white p-5 border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] relative mb-4 font-sans">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#0A0A0A] pb-3 mb-4">
        <div className="flex items-center gap-2 font-mono">
          <span className="px-3 py-1 text-xs font-black uppercase tracking-wider bg-[#E31B23] text-white">
            TIER: {mission.difficulty.toUpperCase()}
          </span>
          <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-1 border border-slate-300">
            MISSION {currentMissionIndex + 1} OF {totalMissions}
          </span>
        </div>

        {/* Reward Value */}
        <div className="flex items-center gap-1.5 px-3 py-1 bg-[#FFD100] border-2 border-[#0A0A0A] text-[#0A0A0A] font-mono text-xs font-black">
          <Award className="w-4 h-4 text-[#E31B23]" />
          <span>REWARD: {pointsAvailable} PTS</span>
          {hintUsed && <span className="text-rose-700 text-[10px]">(-30 HINT)</span>}
        </div>
      </div>

      {/* Main Target Prompt */}
      <div className="text-[#00A8B5] font-mono text-xs tracking-wider uppercase mb-1 font-bold">
        CURRENT OBJECTIVE:
      </div>
      <h2 className="text-2xl sm:text-3xl font-black text-[#0A0A0A] mb-2 tracking-tight">
        {mission.prompt}
      </h2>

      {/* Detailed Description */}
      <p className="text-sm text-slate-700 mb-4 leading-relaxed font-medium">
        {mission.description}
      </p>

      {/* Hint Module */}
      <div className="border-t-2 border-slate-200 pt-3 font-mono">
        {!hintUsed && !isHintExpanded ? (
          <div>
            {!showHintConfirm ? (
              <button
                type="button"
                onClick={() => setShowHintConfirm(true)}
                className="text-xs font-bold text-[#0A0A0A] hover:bg-amber-100 bg-amber-50 border-2 border-[#0A0A0A] px-3 py-1.5 transition-none cursor-pointer flex items-center gap-1.5 shadow-[2px_2px_0px_#0A0A0A]"
              >
                <HelpCircle className="w-3.5 h-3.5 text-[#E31B23]" />
                <span>REQUEST HINT (-30 PTS)</span>
              </button>
            ) : (
              <div className="p-3 bg-amber-50 border-2 border-[#0A0A0A] max-w-lg text-xs shadow-[2px_2px_0px_#0A0A0A]">
                <div className="text-[#0A0A0A] mb-2.5 flex items-start gap-2 font-bold">
                  <AlertCircle className="w-4 h-4 text-[#E31B23] shrink-0 mt-0.5" />
                  <span>
                    Viewing the hint will reduce available reward to 70 points. Continue?
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRevealHint}
                    className="px-3 py-1 bg-[#E31B23] text-white font-bold text-xs uppercase cursor-pointer border border-[#0A0A0A]"
                  >
                    REVEAL HINT
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHintConfirm(false)}
                    className="px-3 py-1 bg-white text-[#0A0A0A] text-xs border border-[#0A0A0A] cursor-pointer"
                  >
                    CANCEL
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="p-3 bg-amber-50 border-2 border-[#0A0A0A] text-xs shadow-[2px_2px_0px_#0A0A0A]">
            <button
              type="button"
              onClick={() => setIsHintExpanded(!isHintExpanded)}
              className="flex items-center justify-between w-full text-left font-bold text-[#0A0A0A]"
            >
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-[#FFD100]" />
                <span>TEGAS STEM HINT:</span>
              </div>
              {isHintExpanded ? (
                <ChevronUp className="w-4 h-4 text-slate-600" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-600" />
              )}
            </button>
            {isHintExpanded && (
              <p className="mt-2 text-slate-800 font-sans text-xs leading-relaxed border-t border-amber-200 pt-2 font-medium">
                {mission.hint}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
