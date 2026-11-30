import React, { useEffect, useState } from 'react';
import { Cpu, Scan, Sparkles } from 'lucide-react';

interface AnalysisOverlayProps {
  isAnalyzing: boolean;
}

export const AnalysisOverlay: React.FC<AnalysisOverlayProps> = ({ isAnalyzing }) => {
  const [phaseIndex, setPhaseIndex] = useState(0);

  const phases = [
    '1. Preprocessing image pixels & contrast...',
    '2. Tracing edge contours & silhouettes...',
    '3. Analyzing surface specular reflections & colors...',
    '4. Querying neural feature embeddings...',
    '5. Synthesizing visual mission validation...',
  ];

  useEffect(() => {
    if (!isAnalyzing) {
      setPhaseIndex(0);
      return;
    }

    const interval = setInterval(() => {
      setPhaseIndex((prev) => (prev + 1) % phases.length);
    }, 1800);

    return () => clearInterval(interval);
  }, [isAnalyzing, phases.length]);

  if (!isAnalyzing) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 transition-all">
      <div className="relative w-full max-w-md p-8 rounded-3xl glass-panel border border-cyan-400/50 shadow-2xl shadow-cyan-950/80 flex flex-col items-center text-center">
        {/* Animated Scanner Hub */}
        <div className="relative w-28 h-28 mb-6 flex items-center justify-center">
          {/* Outer rotating radar ring */}
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-cyan-400/50 animate-radar" />
          
          {/* Pulsing glow background */}
          <div className="w-20 h-20 rounded-2xl bg-cyan-950/80 border border-cyan-400/70 flex items-center justify-center tech-glow-cyan">
            <Cpu className="w-10 h-10 text-cyan-300 animate-pulse" />
          </div>

          {/* Hologram sweep bar */}
          <div className="absolute left-2 right-2 h-1 bg-gradient-to-r from-transparent via-cyan-300 to-transparent shadow-[0_0_10px_#22d3ee] animate-scanline" />
        </div>

        {/* Title */}
        <h3 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-blue-400 to-cyan-200 tracking-wider mb-2 flex items-center gap-2">
          <Scan className="w-5 h-5 text-cyan-400 animate-spin" />
          AI IS ANALYSING YOUR OBJECT...
        </h3>

        {/* Phase Subtitle */}
        <p className="text-sm font-mono text-cyan-300/80 min-h-[1.5rem] mb-6 animate-pulse">
          {phases[phaseIndex]}
        </p>

        {/* Restrained progress bar */}
        <div className="w-full bg-slate-800/80 h-2 rounded-full overflow-hidden p-0.5 border border-cyan-500/30">
          <div className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full animate-pulse-glow w-full" />
        </div>

        <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>Multimodal Vision Transformer in progress</span>
        </div>
      </div>
    </div>
  );
};
