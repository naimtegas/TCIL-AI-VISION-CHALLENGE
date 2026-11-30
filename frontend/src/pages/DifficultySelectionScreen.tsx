import React from 'react';
import { DIFFICULTY_CONFIG } from '../data/missionsData';
import type { Difficulty } from '../types';
import { ArrowLeft, Play, Compass, Lightbulb, Zap } from 'lucide-react';

interface DifficultySelectionScreenProps {
  onSelectDifficulty: (difficulty: Difficulty) => void;
  onBackToHome: () => void;
}

export const DifficultySelectionScreen: React.FC<DifficultySelectionScreenProps> = ({
  onSelectDifficulty,
  onBackToHome,
}) => {
  const levels: Array<{
    id: Difficulty;
    accentColor: string;
    badgeBg: string;
    icon: React.ReactNode;
    examples: string[];
  }> = [
    {
      id: 'explorer',
      accentColor: '#00A8B5',
      badgeBg: 'bg-[#00A8B5] text-white',
      icon: <Compass className="w-6 h-6 text-white" />,
      examples: [
        'Find something used for writing',
        'Find something red',
        'Find a bottle',
        'Find something round',
      ],
    },
    {
      id: 'inventor',
      accentColor: '#FFD100',
      badgeBg: 'bg-[#FFD100] text-[#0A0A0A]',
      icon: <Lightbulb className="w-6 h-6 text-[#0A0A0A]" />,
      examples: [
        'Find something made of metal',
        'Find an object with moving parts',
        'Find something used for measuring',
        'Find an object with a practical purpose',
      ],
    },
    {
      id: 'innovator',
      accentColor: '#E31B23',
      badgeBg: 'bg-[#E31B23] text-white',
      icon: <Zap className="w-6 h-6 text-white" />,
      examples: [
        'Find an object that performs a mechanical function',
        'Find an object with an unusual shape',
        'Show an object from an unusual angle',
        'Find an object that might confuse an AI model',
      ],
    },
  ];

  return (
    <div className="w-full flex-1 flex flex-col items-center justify-center px-4 py-8 max-w-6xl mx-auto font-sans">
      {/* Return button */}
      <div className="w-full mb-6 border-b-2 border-[#0A0A0A] pb-3 text-xs font-mono">
        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] text-[#0A0A0A] font-bold uppercase cursor-pointer hover:bg-slate-100 transition-none"
        >
          <ArrowLeft className="w-4 h-4 text-[#E31B23]" />
          <span>RETURN TO HOME</span>
        </button>
      </div>

      {/* Screen Title */}
      <div className="w-full mb-8">
        <div className="inline-block px-2.5 py-0.5 bg-[#FFD100] border border-[#0A0A0A] text-xs font-mono font-bold uppercase tracking-wider mb-2 text-[#0A0A0A]">
          STEP 01 // SELECT PARTICIPANT LEVEL
        </div>
        <h2 className="text-3xl sm:text-4xl font-black text-[#0A0A0A] tracking-tight uppercase">
          CHOOSE MISSION DIFFICULTY
        </h2>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">
          Select the appropriate challenge level. Each tier contains 5 progressive computer vision
          missions designed for primary and secondary school participants.
        </p>
      </div>

      {/* 3 Difficulty Cards Grid - TEGAS Institutional Style */}
      <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {levels.map((item) => {
          const config = DIFFICULTY_CONFIG[item.id];
          return (
            <div
              key={item.id}
              className="bg-white border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] p-6 flex flex-col justify-between transition-none"
            >
              <div>
                {/* Header Badge */}
                <div className="flex items-center justify-between border-b-2 border-[#0A0A0A] pb-4 mb-4">
                  <div
                    className="w-12 h-12 border-2 border-[#0A0A0A] flex items-center justify-center shadow-[2px_2px_0px_#0A0A0A]"
                    style={{ backgroundColor: item.accentColor }}
                  >
                    {item.icon}
                  </div>
                  <span
                    className={`px-3 py-1 text-xs font-mono font-bold uppercase border border-[#0A0A0A] ${item.badgeBg}`}
                  >
                    {config.badge}
                  </span>
                </div>

                {/* Level Title */}
                <h3 className="text-xl font-black text-[#0A0A0A] mb-1 uppercase">
                  LEVEL {item.id === 'explorer' ? '1' : item.id === 'inventor' ? '2' : '3'}: {config.name}
                </h3>

                <div className="text-xs font-bold text-[#E31B23] mb-3 uppercase font-mono">
                  TARGET: {config.ageGroup}
                </div>

                <p className="text-xs text-slate-600 mb-5 leading-relaxed">
                  {config.description}
                </p>

                {/* Sample missions list */}
                <div className="border-t-2 border-slate-200 pt-4 mb-6">
                  <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-2 font-bold">
                    EXAMPLE OBJECTIVES:
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700 font-medium">
                    {item.examples.map((example, exIdx) => (
                      <li key={exIdx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 bg-[#E31B23] mt-1.5 shrink-0" />
                        <span>{example}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Start Button */}
              <button
                type="button"
                onClick={() => onSelectDifficulty(item.id)}
                className="w-full py-3.5 bg-[#0A0A0A] hover:bg-[#E31B23] text-white font-mono font-bold text-xs uppercase tracking-wider border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] flex items-center justify-center gap-2 cursor-pointer transition-none active:translate-x-0.5 active:translate-y-0.5"
              >
                <Play className="w-4 h-4 fill-current text-white" />
                <span>START {config.name.toUpperCase()} TIER</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
