export type Difficulty = 'explorer' | 'inventor' | 'innovator';
export type LeaderboardTier = Difficulty | 'roleplay';

export type RoleplayVariation = 'act' | 'mystery';

export interface RoleplayScenario {
  id: string;
  title: string;
  emoji: string;
  characterName: string;
  characterRole: string;
  scienceDomain: string;
  variation: RoleplayVariation;
  promptStory: string;
  poseCue: string;
  targetKeywords: string[];
  scienceTitle: string;
  scienceExplanation: string;
  quizQuestion: string;
  quizOption1: string;
  quizOption2: string;
  quizCorrectOption: 1 | 2;
  quizExplanation: string;
}

export interface RoleplayPoseEvaluation {
  expressionSeen: string;
  gestureSeen: string;
  actingScore: number;
  matched: boolean;
  characterReaction: string;
  guessedScenario?: string;
  coachingTip: string;
  isSimulated?: boolean;
}

export interface RoleplayQuizEvaluation {
  fingersDetected: 0 | 1 | 2;
  isCorrect: boolean;
  characterReaction: string;
}

export interface RoleplayBadge {
  id: string;
  title: string;
  description: string;
  emoji: string;
}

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
  difficulty: LeaderboardTier;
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

