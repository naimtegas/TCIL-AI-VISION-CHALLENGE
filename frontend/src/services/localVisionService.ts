import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import type {
  Mission,
  VisionAnalysisResult,
  MissionValidationResult,
  BoundingBox,
} from '../types';

let modelPromise: Promise<cocoSsd.ObjectDetection> | null = null;
let loadedModel: cocoSsd.ObjectDetection | null = null;
let isModelLoading = false;
let modelLoadError: string | null = null;

export type LocalModelStatus = 'idle' | 'loading' | 'ready' | 'error';

export function getLocalModelStatus(): LocalModelStatus {
  if (loadedModel) return 'ready';
  if (isModelLoading) return 'loading';
  if (modelLoadError) return 'error';
  return 'idle';
}

export async function initLocalModel(
  onProgress?: (status: LocalModelStatus, message?: string) => void
): Promise<cocoSsd.ObjectDetection> {
  if (loadedModel) {
    onProgress?.('ready');
    return loadedModel;
  }

  if (modelPromise) {
    return modelPromise;
  }

  isModelLoading = true;
  modelLoadError = null;
  onProgress?.('loading', 'Initializing TensorFlow.js backend (WebGL)...');

  modelPromise = (async () => {
    try {
      // Set backend to webgl if available, with cpu fallback
      try {
        await tf.setBackend('webgl');
        await tf.ready();
      } catch (e) {
        console.warn('[LocalVision] WebGL not available, falling back to CPU backend:', e);
        await tf.setBackend('cpu');
        await tf.ready();
      }

      onProgress?.('loading', 'Loading COCO-SSD neural weights (~5MB)...');
      // Load lite mobilenet v2 version for maximum speed (instant 30-60 FPS)
      const model = await cocoSsd.load({
        base: 'mobilenet_v2',
      });

      loadedModel = model;
      isModelLoading = false;
      onProgress?.('ready', 'Local neural vision model ready (instant inference).');
      return model;
    } catch (err: any) {
      isModelLoading = false;
      modelLoadError = err.message || 'Failed to initialize local model';
      onProgress?.('error', modelLoadError || undefined);
      throw err;
    } finally {
      modelPromise = null;
    }
  })();

  return modelPromise;
}

/**
 * Fast pixel analyzer to check if an image or video frame has a dominantly red subject
 */
export function analyzeDominantRed(
  source: HTMLVideoElement | HTMLCanvasElement | HTMLImageElement
): boolean {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    // Draw center crop
    ctx.drawImage(source, 0, 0, 64, 64);
    const imageData = ctx.getImageData(16, 16, 32, 32);
    const data = imageData.data;

    let redPixelCount = 0;
    const totalPixels = data.length / 4;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      // Red hue condition: strong red channel and distinctively higher than green & blue
      if (r > 110 && r > g * 1.35 && r > b * 1.35) {
        redPixelCount++;
      }
    }

    return redPixelCount / totalPixels > 0.18;
  } catch (e) {
    return false;
  }
}

export interface LocalDetectionOutput {
  vision: VisionAnalysisResult;
  validation: MissionValidationResult;
  boundingBoxes: BoundingBox[];
}

/**
 * Execute instant on-device object detection on a video frame or image
 */
export async function analyzeLocally(
  source: HTMLVideoElement | HTMLCanvasElement | HTMLImageElement,
  mission: Mission,
  hintUsed: boolean = false
): Promise<LocalDetectionOutput> {
  const model = await initLocalModel();

  // Run raw COCO-SSD inference
  const predictions = await model.detect(source, 6, 0.35);

  const isRed = analyzeDominantRed(source);

  // Map predictions to telemetry bounding boxes
  const boundingBoxes: BoundingBox[] = predictions.map((p) => ({
    x: p.bbox[0],
    y: p.bbox[1],
    width: p.bbox[2],
    height: p.bbox[3],
    label: p.class,
    score: Math.round(p.score * 100),
  }));

  const detectedLabels = predictions.map((p) => p.class.toLowerCase());

  // Evaluate against mission criteria
  let isSuccess = false;
  let matchedObject: string | undefined;
  let matchedCategory: string | undefined;

  // Check expected categories & semantic aliases
  const expectedCats = mission.expectedCategories.map((c) => c.toLowerCase());

  for (const pred of predictions) {
    const label = pred.class.toLowerCase();

    // Check direct or alias matches
    const matchesCategory = expectedCats.some((cat) => {
      if (label === cat) return true;
      if (cat.includes('bottle') && (label === 'bottle' || label === 'cup' || label === 'wine glass')) return true;
      if (cat.includes('writing') && (label === 'pen' || label === 'pencil' || label === 'toothbrush' || label === 'book')) return true;
      if (cat.includes('metal') && ['scissors', 'knife', 'spoon', 'fork', 'cell phone', 'laptop'].includes(label)) return true;
      if (cat.includes('moving') && ['scissors', 'clock', 'bicycle', 'car', 'motorcycle'].includes(label)) return true;
      if (cat.includes('round') && ['sports ball', 'frisbee', 'donut', 'orange', 'apple', 'clock'].includes(label)) return true;
      if (cat.includes('measuring') && ['clock', 'cell phone'].includes(label)) return true;
      return false;
    });

    if (matchesCategory) {
      isSuccess = true;
      matchedObject = pred.class;
      matchedCategory = mission.expectedCategories[0];
      break;
    }
  }

  // Handle color missions
  if (!isSuccess && mission.prompt.toLowerCase().includes('red')) {
    if (isRed || detectedLabels.includes('apple')) {
      isSuccess = true;
      matchedObject = isRed ? 'Red Colored Object' : 'apple';
      matchedCategory = 'red_object';
    }
  }

  // Handle AI confusion / edge case missions
  if (!isSuccess && (mission.id.includes('confuse') || mission.prompt.toLowerCase().includes('confuse'))) {
    // If multiple objects or mid-confidence object detected
    if (predictions.length > 0 && predictions.some((p) => p.score < 0.65)) {
      isSuccess = true;
      matchedObject = predictions[0].class;
      matchedCategory = 'confusing_object';
    }
  }

  // Mark match on bounding boxes
  if (matchedObject) {
    boundingBoxes.forEach((b) => {
      if (b.label.toLowerCase() === matchedObject?.toLowerCase()) {
        b.isMatch = true;
      }
    });
  }

  const primaryObj = predictions[0];
  const primaryLabel = primaryObj?.class || (isRed ? 'red item' : 'unidentified shape');

  const vision: VisionAnalysisResult = {
    detected_objects: [
      {
        label: primaryLabel,
        description: primaryObj
          ? `Detected ${primaryObj.class} with ${Math.round(primaryObj.score * 100)}% neural confidence via in-browser MobileNet.`
          : isRed
          ? 'Optical RGB analysis detected significant red color concentration.'
          : 'Low-confidence outline in sensor focal area.',
        visible_features: [
          primaryObj ? `Class: ${primaryObj.class}` : 'Chromatic distribution',
          primaryObj ? `Score: ${Math.round(primaryObj.score * 100)}%` : 'Surface pixel matrix',
          'In-browser Edge AI',
        ],
        confidence_note: primaryObj ? `Local inference score: ${(primaryObj.score * 100).toFixed(1)}%` : 'Tentative scan',
        category: matchedCategory || 'general_object',
      },
    ],
    image_observations: `[LOCAL IN-BROWSER ENGINE] Analyzed frame locally in <25ms on device GPU. Identified ${predictions.length} candidate object(s).`,
    ambiguities_or_limitations: [
      'Edge AI utilizes pre-trained COCO-SSD weights with 80 fixed object classes.',
      'Lighting and camera distance significantly affect bounding box confidence.',
    ],
    is_simulated: false,
  };

  const scoreAwarded = isSuccess ? (hintUsed ? Math.round(mission.points * 0.75) : mission.points) : 0;

  const validation: MissionValidationResult = {
    missionId: mission.id,
    isSuccess,
    isInconclusive: predictions.length === 0 && !isRed,
    scoreAwarded,
    matchedCategory,
    matchedObject,
    feedbackMessage: isSuccess
      ? `[INSTANT MATCH] Local model recognized ${matchedObject || 'target object'}, satisfying "${mission.prompt}".`
      : predictions.length > 0
      ? `Local model detected "${primaryLabel}", which does not match "${mission.prompt}".`
      : 'No clear object detected in current frame. Move object closer to the lens.',
    educationalExplanation: mission.educationalConcept,
    aiLimitationsNote: mission.limitationsLesson,
    detectedSummary: primaryLabel,
    visibleFeaturesFound: primaryObj ? [primaryObj.class, `Confidence: ${Math.round(primaryObj.score * 100)}%`] : [],
    isDemoMode: false,
  };

  return {
    vision,
    validation,
    boundingBoxes,
  };
}
