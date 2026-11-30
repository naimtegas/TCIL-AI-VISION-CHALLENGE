export type Difficulty = 'explorer' | 'inventor' | 'innovator';

export interface Mission {
  id: string;
  difficulty: Difficulty;
  order: number;
  title: string;
  prompt: string;
  description: string;
  points: number;
  hint: string;
  expectedCategories: string[];
  expectedFeatures: string[];
  educationalTopic: string;
  educationalConcept: string;
  limitationsLesson: string;
  sampleAnswers: string[];
}

export interface DetectedObject {
  label: string;
  description: string;
  visible_features: string[];
  confidence_note?: string;
  estimated_color?: string;
  detected_shape?: string;
  category?: string;
}

export interface VisionAnalysisResult {
  detected_objects: DetectedObject[];
  image_observations: string;
  ambiguities_or_limitations: string[];
  suggested_category?: string;
  is_simulated?: boolean;
}

export interface MissionValidationResult {
  missionId: string;
  isSuccess: boolean;
  isInconclusive: boolean;
  scoreAwarded: number;
  matchedCategory?: string;
  matchedObject?: string;
  feedbackMessage: string;
  educationalExplanation: string;
  aiLimitationsNote: string;
  detectedSummary: string;
  visibleFeaturesFound: string[];
  isDemoMode: boolean;
}

export interface AnalyzeResponse {
  success: boolean;
  vision: VisionAnalysisResult;
  validation: MissionValidationResult;
  error?: string;
}

export interface LeaderboardEntry {
  id: string;
  nickname: string;
  score: number;
  difficulty: Difficulty;
  missionsCompleted: number;
  totalMissions: number;
  accuracy: number;
  timeTakenSeconds: number;
  date: string;
}

export interface GameSessionState {
  difficulty: Difficulty;
  currentMissionIndex: number;
  score: number;
  completedMissionIds: string[];
  hintUsedMissionIds: string[];
  attemptsPerMission: Record<string, number>;
  startTime: number;
  endTime?: number;
  isCompleted: boolean;
}

export type InferenceEngine = 'cloud' | 'local';

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  score: number;
  isMatch?: boolean;
}

