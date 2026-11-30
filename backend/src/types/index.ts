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

export interface VisionServiceConfig {
  provider: 'gemini' | 'openai' | 'mock';
  apiKey?: string;
  model?: string;
}
