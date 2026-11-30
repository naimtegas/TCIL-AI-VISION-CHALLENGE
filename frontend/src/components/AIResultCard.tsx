import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import type { VisionAnalysisResult, MissionValidationResult } from '../types';
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  ArrowRight,
  RotateCcw,
  BookOpen,
  AlertTriangle,
  Cpu,
} from 'lucide-react';

interface AIResultCardProps {
  vision: VisionAnalysisResult;
  validation: MissionValidationResult;
  onNext: () => void;
  onRetry: () => void;
  isLastMission: boolean;
}

export const AIResultCard: React.FC<AIResultCardProps> = ({
  vision,
  validation,
  onNext,
  onRetry,
  isLastMission,
}) => {
  const { isSuccess, isInconclusive, scoreAwarded, feedbackMessage, educationalExplanation, aiLimitationsNote } =
    validation;

  useEffect(() => {
    if (isSuccess) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#E31B23', '#FFD100', '#00A8B5', '#0A0A0A'],
        });
      } catch (e) {
        // Fallback
      }
    }
  }, [isSuccess]);

  const primaryDetected = vision.detected_objects?.[0];

  return (
    <div className="w-full bg-white p-5 md:p-6 border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] relative mt-4 font-sans">
      {/* Demo Mode banner if simulated */}
      {validation.isDemoMode && (
        <div className="mb-4 px-3 py-1.5 bg-[#FFD100] border-2 border-[#0A0A0A] text-[#0A0A0A] text-xs font-mono font-bold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#0A0A0A] shrink-0" />
          <span>[DEMO SIMULATION // TEST ENGINE ACTIVE]</span>
        </div>
      )}

      {/* Main Status Header Banner */}
      <div
        className={`p-4 mb-5 border-2 border-[#0A0A0A] flex flex-wrap items-center justify-between gap-4 ${
          isSuccess
            ? 'bg-[#00A8B5] text-white shadow-[2px_2px_0px_#0A0A0A]'
            : isInconclusive
            ? 'bg-[#FFD100] text-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A]'
            : 'bg-[#FFF1F2] border-[#E31B23] text-[#E31B23]'
        }`}
      >
        <div className="flex items-center gap-3">
          {isSuccess ? (
            <div className="w-10 h-10 bg-white text-[#00A8B5] border-2 border-[#0A0A0A] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          ) : isInconclusive ? (
            <div className="w-10 h-10 bg-white text-[#0A0A0A] border-2 border-[#0A0A0A] flex items-center justify-center shrink-0">
              <HelpCircle className="w-6 h-6" />
            </div>
          ) : (
            <div className="w-10 h-10 bg-white text-[#E31B23] border-2 border-[#E31B23] flex items-center justify-center shrink-0">
              <XCircle className="w-6 h-6" />
            </div>
          )}

          <div>
            <h3 className="text-base md:text-lg font-black uppercase tracking-tight">
              {isSuccess
                ? 'CRITERIA MATCHED: MISSION COMPLETE!'
                : isInconclusive
                ? 'INCONCLUSIVE DETECTION'
                : 'OBJECT MISMATCH'}
            </h3>
            <p className="text-xs md:text-sm font-medium mt-0.5 opacity-95">{feedbackMessage}</p>
          </div>
        </div>

        {/* Awarded Score */}
        {isSuccess && (
          <div className="px-4 py-2 bg-[#FFD100] text-[#0A0A0A] font-black font-mono text-xl shrink-0 border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A]">
            +{scoreAwarded} PTS
          </div>
        )}
      </div>

      {/* Telemetry Detail Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5 font-mono text-xs">
        {/* Left: What AI Identified */}
        <div className="p-4 bg-[#F8FAFC] border-2 border-[#0A0A0A]">
          <div className="flex items-center gap-1.5 text-[11px] text-[#E31B23] font-black uppercase tracking-wider mb-2">
            <Cpu className="w-3.5 h-3.5" />
            <span>IDENTIFIED OBJECT:</span>
          </div>

          <div className="text-lg font-black text-[#0A0A0A] mb-1 uppercase font-sans">
            {primaryDetected?.label || 'UNIDENTIFIED OBJECT'}
          </div>

          {primaryDetected?.description && (
            <p className="text-xs text-slate-700 mb-3 font-sans leading-normal">
              {primaryDetected.description}
            </p>
          )}

          {primaryDetected?.visible_features && primaryDetected.visible_features.length > 0 && (
            <div className="pt-2 border-t border-slate-300">
              <div className="text-[10px] text-slate-500 font-bold mb-1.5 uppercase">
                DETECTED FEATURES:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {primaryDetected.visible_features.map((feat, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 bg-white border border-[#0A0A0A] text-[#0A0A0A] text-[11px] font-medium"
                  >
                    • {feat}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Optical Scene Observations */}
        <div className="p-4 bg-[#F8FAFC] border-2 border-[#0A0A0A] flex flex-col justify-between">
          <div>
            <div className="text-[11px] text-[#00A8B5] font-black uppercase tracking-wider mb-2">
              SCENE OBSERVATIONS:
            </div>
            <p className="text-xs text-slate-700 font-sans leading-relaxed mb-2 font-medium">
              {vision.image_observations || 'Boundary analysis and shape evaluation complete.'}
            </p>

            {vision.ambiguities_or_limitations && vision.ambiguities_or_limitations.length > 0 && (
              <ul className="text-[11px] text-slate-600 list-disc list-inside space-y-0.5 mb-2 font-sans">
                {vision.ambiguities_or_limitations.map((lim, idx) => (
                  <li key={idx}>{lim}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="text-[10px] text-slate-500 italic pt-2 border-t border-slate-300">
            * Vision models calculate probabilistic classifications based on pixel geometry.
          </div>
        </div>
      </div>

      {/* STEM Learning Bite */}
      <div className="p-4 bg-[#FFFBEB] border-2 border-[#0A0A0A] mb-5">
        <div className="flex items-center gap-2 text-xs text-[#E31B23] font-mono font-black uppercase tracking-wider mb-1.5">
          <BookOpen className="w-4 h-4" />
          <span>TEGAS STEM EDUCATIONAL LESSON:</span>
        </div>
        <p className="text-xs text-slate-800 leading-relaxed font-sans mb-3 font-medium">
          {educationalExplanation}
        </p>

        {aiLimitationsNote && (
          <div className="p-2.5 bg-white border border-[#0A0A0A] text-xs text-slate-700 flex items-start gap-2 font-sans">
            <span className="text-[#E31B23] font-mono font-bold shrink-0">[LIMITATION]</span>
            <div>{aiLimitationsNote}</div>
          </div>
        )}
      </div>

      {/* Action Controls */}
      <div className="flex items-center justify-end gap-3 pt-3 border-t-2 border-slate-200 font-mono">
        {!isSuccess ? (
          <button
            type="button"
            onClick={onRetry}
            className="w-full md:w-auto px-6 py-3 bg-white hover:bg-slate-100 border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] text-[#0A0A0A] font-bold text-xs uppercase tracking-wider transition-none flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#E31B23]" />
            <span>TRY ANOTHER OBJECT / ANGLE</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onNext}
            className="w-full md:w-auto px-8 py-3.5 bg-[#E31B23] hover:bg-[#c9151c] text-white border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] font-black text-sm uppercase tracking-wider transition-none flex items-center justify-center gap-2 cursor-pointer active:translate-x-0.5 active:translate-y-0.5"
          >
            <span>{isLastMission ? 'PROCEED TO FINAL RESULTS >>' : 'ADVANCE TO NEXT MISSION >>'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
