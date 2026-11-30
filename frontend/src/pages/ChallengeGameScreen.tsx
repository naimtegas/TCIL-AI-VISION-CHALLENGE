import React, { useState } from 'react';
import type { Mission, VisionAnalysisResult, MissionValidationResult, InferenceEngine } from '../types';
import { MissionCard } from '../components/MissionCard';
import { CameraCapture } from '../components/CameraCapture';
import { AIResultCard } from '../components/AIResultCard';
import { submitImageForAnalysis } from '../services/api';
import { ArrowLeft, AlertTriangle } from 'lucide-react';

interface ChallengeGameScreenProps {
  missions: Mission[];
  currentMissionIndex: number;
  score: number;
  completedMissionIds: string[];
  hintUsedMissionIds: string[];
  isDemoMode: boolean;
  onMissionSuccess: (missionId: string, pointsAwarded: number, hintUsed: boolean) => void;
  onNextMission: () => void;
  onBackToDifficulty: () => void;
  onFinishGame: () => void;
  engine: InferenceEngine;
}

export const ChallengeGameScreen: React.FC<ChallengeGameScreenProps> = ({
  missions,
  currentMissionIndex,
  score: _score,
  completedMissionIds,
  hintUsedMissionIds,
  isDemoMode,
  onMissionSuccess,
  onNextMission,
  onBackToDifficulty,
  onFinishGame,
  engine,
}) => {
  const currentMission = missions[currentMissionIndex];

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [visionResult, setVisionResult] = useState<VisionAnalysisResult | null>(null);
  const [validationResult, setValidationResult] = useState<MissionValidationResult | null>(null);
  const [hintUsedThisMission, setHintUsedThisMission] = useState(
    hintUsedMissionIds.includes(currentMission.id)
  );

  const isCompleted = completedMissionIds.includes(currentMission.id);
  const isLastMission = currentMissionIndex === missions.length - 1;

  const handleUseHint = () => {
    setHintUsedThisMission(true);
  };

  // Submit image from Cloud API pipeline
  const handleSubmitImage = async (base64Image: string, isAuto: boolean) => {
    if (!base64Image || isAnalyzing) return;

    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const response = await submitImageForAnalysis({
        image: base64Image,
        missionId: currentMission.id,
        hintUsed: hintUsedThisMission,
        demoMode: isDemoMode,
      });

      if (!response.success) {
        throw new Error(response.error || 'Vision inference failed.');
      }

      setVisionResult(response.vision);
      setValidationResult(response.validation);

      // If validated successfully and not already counted for points
      if (response.validation.isSuccess && !isCompleted) {
        onMissionSuccess(
          currentMission.id,
          response.validation.scoreAwarded,
          hintUsedThisMission
        );
      }
    } catch (err: any) {
      if (!isAuto) {
        setAnalysisError(err.message || 'Vision analysis request failed.');
      } else {
        console.warn('Auto-scan background frame dropped:', err.message);
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Immediate callback from local in-browser neural model
  const handleLocalResult = (result: {
    vision: VisionAnalysisResult;
    validation: MissionValidationResult;
  }) => {
    setVisionResult(result.vision);
    setValidationResult(result.validation);

    if (result.validation.isSuccess && !isCompleted) {
      onMissionSuccess(
        currentMission.id,
        result.validation.scoreAwarded,
        hintUsedThisMission
      );
    }
  };

  const handleRetry = () => {
    setVisionResult(null);
    setValidationResult(null);
    setAnalysisError(null);
  };

  const handleNext = () => {
    setVisionResult(null);
    setValidationResult(null);
    setAnalysisError(null);
    setHintUsedThisMission(false);

    if (isLastMission) {
      onFinishGame();
    } else {
      onNextMission();
    }
  };

  return (
    <div className="w-full flex-1 flex flex-col px-4 py-5 max-w-7xl mx-auto font-sans">
      {/* Top Progress & Navigation Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-4 mb-5 border-b-2 border-[#0A0A0A] pb-3 text-xs font-mono">
        <button
          type="button"
          onClick={onBackToDifficulty}
          disabled={isAnalyzing}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] text-[#0A0A0A] font-bold uppercase cursor-pointer hover:bg-slate-100 transition-none"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#E31B23]" />
          <span>CHANGE TIER</span>
        </button>

        {/* Technical Mission Progress Blocks */}
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline text-[11px] font-bold text-slate-600 uppercase">
            MISSION {currentMissionIndex + 1}/{missions.length}
          </span>
          <div className="flex items-center gap-1.5">
            {missions.map((m, idx) => (
              <div
                key={m.id}
                className={`h-3 border border-[#0A0A0A] transition-none ${
                  idx === currentMissionIndex
                    ? 'w-10 bg-[#E31B23]'
                    : completedMissionIds.includes(m.id)
                    ? 'w-5 bg-[#FFD100]'
                    : 'w-5 bg-slate-200'
                }`}
                title={`Mission ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Responsive 2-Column Workspace for Laptops & Exhibition Screens */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Mission Objective, Errors, and AI Result */}
        <div className="lg:col-span-5 min-w-0 space-y-4">
          <MissionCard
            mission={currentMission}
            currentMissionIndex={currentMissionIndex}
            totalMissions={missions.length}
            hintUsed={hintUsedThisMission}
            onUseHint={handleUseHint}
          />

          {/* Manual Request Error Box */}
          {analysisError && (
            <div className="w-full p-3.5 bg-[#FFF1F2] border-2 border-[#0A0A0A] shadow-[3px_3px_0px_#0A0A0A] text-[#0A0A0A] text-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <AlertTriangle className="w-4 h-4 text-[#E31B23] shrink-0" />
                <span className="font-medium break-words">{analysisError}</span>
              </div>
              <button
                type="button"
                onClick={handleRetry}
                className="px-2.5 py-1 bg-[#E31B23] text-white border border-[#0A0A0A] font-mono font-bold uppercase hover:bg-[#c9151c] cursor-pointer shrink-0"
              >
                DISMISS
              </button>
            </div>
          )}

          {/* Mission Result & STEM Lesson Card */}
          {visionResult && validationResult && (
            <AIResultCard
              vision={visionResult}
              validation={validationResult}
              onNext={handleNext}
              onRetry={handleRetry}
              isLastMission={isLastMission}
            />
          )}
        </div>

        {/* Right Column: Sticky Camera Viewport */}
        <div className="lg:col-span-7 min-w-0 lg:sticky lg:top-20">
          <CameraCapture
            onImageReady={() => {}}
            onSubmit={handleSubmitImage}
            isAnalyzing={isAnalyzing}
            lastVisionResult={visionResult}
            lastValidationResult={validationResult}
            targetPrompt={currentMission.prompt}
            currentMission={currentMission}
            hintUsed={hintUsedThisMission}
            engine={engine}
            onLocalResult={handleLocalResult}
          />
        </div>
      </div>
    </div>
  );
};
