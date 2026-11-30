import { Mission, MissionValidationResult, VisionAnalysisResult } from '../types/index.js';
import { getMissionById } from '../data/missions.js';

// Category mappings for semantic object classification
const CATEGORY_MAP: Record<string, string[]> = {
  writing_instrument: [
    'pen', 'pencil', 'ballpoint', 'marker', 'highlighter', 'crayon', 'stylus',
    'fountain pen', 'felt-tip pen', 'whiteboard marker', 'dry erase marker',
    'gel pen', 'writing tool', 'sharpie', 'lead pencil', 'mechanical pencil', 'chalk'
  ],
  red_object: [
    'red', 'crimson', 'scarlet', 'ruby', 'cherry', 'maroon', 'red apple',
    'red bottle', 'red pen', 'red book', 'red cup', 'red box', 'red cap',
    'red shirt', 'red paper', 'red marker', 'red container'
  ],
  bottle: [
    'bottle', 'water bottle', 'flask', 'thermos', 'tumbler', 'canteen',
    'beverage bottle', 'plastic bottle', 'glass bottle', 'drink container',
    'dispenser', 'reusable bottle', 'hydro flask'
  ],
  round_object: [
    'ball', 'coin', 'tape', 'roll of tape', 'tape roll', 'clock', 'circular lid',
    'lid', 'badge', 'wheel', 'disc', 'disk', 'coaster', 'ring', 'circular button',
    'marble', 'sphere', 'round mirror', 'compact mirror', 'plate'
  ],
  reading_material: [
    'book', 'textbook', 'notebook', 'novel', 'magazine', 'newspaper',
    'brochure', 'flyer', 'pamphlet', 'printed sheet', 'reading book',
    'comic', 'manual', 'notepad', 'paper with text'
  ],
  metal_object: [
    'key', 'keys', 'keychain', 'scissors', 'spoon', 'fork', 'cutlery',
    'paperclip', 'metal ruler', 'coin', 'coins', 'stapler', 'carabiner',
    'metal flask', 'metal bottle', 'stainless steel', 'screw', 'bolt',
    'nut', 'wrench', 'paper clip', 'metal clip', 'silverware'
  ],
  object_with_moving_parts: [
    'scissors', 'stapler', 'retractable pen', 'click pen', 'glasses',
    'eyeglasses', 'spectacles', 'hinge', 'mechanical pencil', 'hole puncher',
    'binder clip', 'spring clamp', 'pliers', 'tongs', 'folding ruler', 'compass'
  ],
  measuring_tool: [
    'ruler', 'tape measure', 'measuring tape', 'caliper', 'set square',
    'protractor', 'triangle ruler', 'architect scale', 'meter stick', 'measuring stick'
  ],
  classroom_object: [
    'whiteboard eraser', 'eraser', 'rubber', 'pencil case', 'pencil box',
    'notebook', 'textbook', 'marker', 'pen', 'pencil', 'glue stick',
    'pencil sharpener', 'sharpener', 'ruler', 'scissors', 'stapler', 'compass'
  ],
  screen_device: [
    'smartphone', 'phone', 'mobile phone', 'iphone', 'android', 'cell phone',
    'tablet', 'ipad', 'smartwatch', 'digital watch', 'watch', 'calculator',
    'laptop', 'computer', 'monitor', 'display', 'screen', 'digital timer'
  ],
  mechanical_device: [
    'stapler', 'hole puncher', 'scissors', 'clamp', 'binder clip', 'clothes peg',
    'pliers', 'retractable pen', 'manual sharpener', 'tweezers', 'spring clip', 'vice'
  ],
  unusual_shape: [
    'origami', 'crumpled paper', 'paper crane', 'irregular keychain',
    'tangled cable', 'tangled wire', 'sculpture', 'abstract shape',
    'folded paper', 'puzzle piece', 'geometric craft', 'irregular polygon'
  ],
  unusual_angle_view: [
    'bottom view', 'axial view', 'end-on view', 'top-down view', 'underside',
    'extreme perspective', 'foreshortened', 'unusual angle', 'oblique angle',
    'extreme close up', 'macro view'
  ],
  confusable_object: [
    'glue stick', 'marker', 'highlighter', 'lipstick', 'vape', 'cylinder container',
    'apple', 'ball', 'calculator', 'phone', 'token', 'coin', 'eraser', 'sponge',
    'stylus', 'pen'
  ],
  difficult_vision_target: [
    'transparent glass', 'glass', 'clear glass', 'water glass', 'mirror',
    'reflection', 'transparent bottle', 'camouflage', 'low contrast',
    'occluded', 'partially hidden', 'shiny metal', 'glare'
  ]
};

const EMPTY_OBJECT_LABELS = new Set([
  '',
  'none',
  'nothing',
  'no object',
  'no objects',
  'no clear object',
  'no distinct object',
  'empty',
  'empty background',
  'empty room',
  'empty desk',
  'empty table',
  'background',
  'blank',
  'unknown',
  'inconclusive',
]);

function isEmptyObjectLabel(label: string): boolean {
  const normalized = label.trim().toLowerCase();
  if (EMPTY_OBJECT_LABELS.has(normalized)) return true;
  return /^(no\s+(object|item|clear|distinct)|nothing\s+visible|empty\s+)/i.test(normalized);
}

function containsWholeWord(text: string, keyword: string): boolean {
  const escaped = keyword.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (!escaped) return false;
  return new RegExp(`\\b${escaped}\\b`, 'i').test(text);
}

export class MissionValidator {
  /**
   * Validates vision analysis findings against the trusted mission rules.
   */
  public static validate(
    missionId: string,
    vision: VisionAnalysisResult,
    hintUsed: boolean = false,
    isDemo: boolean = false
  ): MissionValidationResult {
    const mission = getMissionById(missionId);

    if (!mission) {
      return {
        missionId,
        isSuccess: false,
        isInconclusive: true,
        scoreAwarded: 0,
        feedbackMessage: 'Mission configuration not found. Please select a valid challenge.',
        educationalExplanation: 'AI systems rely on structured task specifications to assess performance accurately.',
        aiLimitationsNote: 'Without a clear ground-truth target, a vision model cannot determine if its detection satisfies task goals.',
        detectedSummary: 'Unknown mission target',
        visibleFeaturesFound: [],
        isDemoMode: isDemo,
      };
    }

    const detectedObjects = vision.detected_objects || [];
    const meaningfulObjects = detectedObjects.filter((obj) => !isEmptyObjectLabel(obj.label || ''));
    const observations = (vision.image_observations || '').toLowerCase();

    // Check for inconclusive conditions (e.g. empty, blurry, too dark, no distinct object)
    if (meaningfulObjects.length === 0) {
      return {
        missionId,
        isSuccess: false,
        isInconclusive: true,
        scoreAwarded: 0,
        feedbackMessage:
          'Inconclusive detection! The camera view was too blurry, dark, or no distinct object was identified. Please position your object clearly in good light and try again.',
        educationalExplanation:
          'Computer vision algorithms require adequate lighting and clear edge contrast. In low light or severe motion blur, neural activations remain below classification thresholds.',
        aiLimitationsNote:
          'Unlike human eyes that adjust dynamically across wide dynamic ranges, standard webcams and digital sensors can lose critical texture details in shadows.',
        detectedSummary: 'Inconclusive / No distinct object detected',
        visibleFeaturesFound: [],
        isDemoMode: isDemo,
      };
    }

    // Inspect detected objects and visible features (skip free-form description to avoid negation false positives)
    const allLabels: string[] = [];
    const allFeatures: string[] = [];

    for (const obj of meaningfulObjects) {
      if (obj.label) allLabels.push(obj.label.toLowerCase());
      if (obj.category) allLabels.push(obj.category.toLowerCase());
      if (obj.estimated_color) allLabels.push(obj.estimated_color.toLowerCase());
      if (obj.detected_shape) allLabels.push(obj.detected_shape.toLowerCase());
      if (Array.isArray(obj.visible_features)) {
        for (const feat of obj.visible_features) {
          allFeatures.push(feat.toLowerCase());
        }
      }
    }

    const primaryObject = meaningfulObjects[0];
    const detectedSummary = primaryObject
      ? `${primaryObject.label}${primaryObject.description ? ` (${primaryObject.description})` : ''}`
      : 'Uncertain object';

    // Check mission category matches
    let matchedCategory: string | undefined;
    let matchedObject: string | undefined;
    let isMatch = false;

    // 1. Direct category match against expectedCategories using whole-word boundaries
    for (const expectedCat of mission.expectedCategories) {
      const targetKeywords = [
        expectedCat,
        expectedCat.replace(/_/g, ' '),
        ...(CATEGORY_MAP[expectedCat] || []),
      ];

      for (const keyword of targetKeywords) {
        for (const label of allLabels) {
          if (containsWholeWord(label, keyword)) {
            isMatch = true;
            matchedCategory = expectedCat;
            matchedObject = label;
            break;
          }
        }
        if (isMatch) break;

        for (const feat of allFeatures) {
          if (containsWholeWord(feat, keyword)) {
            isMatch = true;
            matchedCategory = expectedCat;
            matchedObject = feat;
            break;
          }
        }
        if (isMatch) break;
      }
      if (isMatch) break;
    }

    // 2. Mission-specific special evaluation rules
    if (!isMatch) {
      isMatch = this.evaluateSpecialCriteria(mission.id, allLabels, allFeatures, observations, primaryObject);
      if (isMatch) {
        matchedCategory = mission.expectedCategories[0];
        matchedObject = primaryObject?.label || 'Target candidate';
      }
    }

    // Determine points and messages
    if (isMatch) {
      const scoreAwarded = hintUsed ? 70 : mission.points;
      const featuresFound = primaryObject?.visible_features?.slice(0, 3) || [];

      return {
        missionId,
        isSuccess: true,
        isInconclusive: false,
        scoreAwarded,
        matchedCategory,
        matchedObject: primaryObject?.label || matchedObject,
        feedbackMessage: `Mission Complete! The AI identified ${primaryObject?.label || 'a matching item'}, which fulfills "${mission.prompt}".`,
        educationalExplanation: mission.educationalConcept,
        aiLimitationsNote: mission.limitationsLesson,
        detectedSummary,
        visibleFeaturesFound: featuresFound,
        isDemoMode: isDemo,
      };
    }

    // If no match was found:
    return {
      missionId,
      isSuccess: false,
      isInconclusive: false,
      scoreAwarded: 0,
      feedbackMessage: `Not quite! The AI detected "${primaryObject?.label || 'a different item'}", which does not match "${mission.prompt}". Try another object or angle!`,
      educationalExplanation: mission.educationalConcept,
      aiLimitationsNote: mission.limitationsLesson,
      detectedSummary,
      visibleFeaturesFound: primaryObject?.visible_features || [],
      isDemoMode: isDemo,
    };
  }

  /**
   * Handles special rule-based mission evaluations (e.g. color checks, shapes, mechanical aspects).
   */
  private static evaluateSpecialCriteria(
    missionId: string,
    labels: string[],
    features: string[],
    observations: string,
    primaryObject?: any
  ): boolean {
    const combinedText = `${labels.join(' ')} ${features.join(' ')} ${observations}`;

    switch (missionId) {
      case 'exp-02-red':
        // Color detection: red, crimson, scarlet, ruby, maroon, pinkish-red
        return /red|crimson|scarlet|ruby|maroon|burgundy|vermilion/.test(combinedText);

      case 'exp-04-round':
        // Circularity: round, circular, sphere, circle, cylinder top, disc, ring
        return /round|circular|circle|sphere|spherical|curved boundary|disc|cylinder cap|coin|ball|tape/.test(
          combinedText
        );

      case 'inv-01-metal':
        // Metal: metallic, silver, stainless, chrome, steel, brass, bronze, iron, shiny metal, specular reflection
        return /metal|metallic|steel|silver|chrome|brass|bronze|iron|aluminum|aluminium|specular|alloy/.test(
          combinedText
        );

      case 'inv-02-moving-parts':
        // Moving parts: pivot, hinge, joint, scissor, clicker, mechanical, folding, sliding, rotary
        return /pivot|hinge|joint|scissor|stapler|clicker|fold|spring|blade|retractable|articulated/.test(
          combinedText
        );

      case 'inv-03-measure-length':
        // Measuring: ruler, scale, graduation, ticks, cm, mm, inch, caliper, tape measure
        return /ruler|measure|graduation|scale|centimeter|inch|tick mark|caliper|measuring/.test(
          combinedText
        );

      case 'inv-05-screen':
        // Screen: screen, display, lcd, oled, glass panel, bezel, illuminated, monitor, phone, tablet
        return /screen|display|lcd|oled|glass panel|bezel|touchscreen|monitor|phone|calculator|watch/.test(
          combinedText
        );

      case 'ino-01-mechanical':
        // Mechanical: leverage, lever, fulcrum, compression, clamp, spring, shear, gear, latch
        return /lever|fulcrum|spring|clamp|shear|punch|staple|clip|peg|mechanical|articulation/.test(
          combinedText
        );

      case 'ino-02-unusual-shape':
        // Unusual shape: origami, crumpled, irregular, non-standard, asymmetric, complex contour, folded
        return /origami|crumple|folded|irregular|asymmetric|creased|tangled|non-standard|complex geometry/.test(
          combinedText
        );

      case 'ino-03-unusual-angle':
        // Unusual angle: axial, foreshortened, bottom, underside, top-down, non-canonical, oblique
        return /angle|perspective|foreshorten|axial|bottom|underside|top-down|profile|unusual view|tilted/.test(
          combinedText
        );

      case 'ino-04-confusable':
        // Confusable: resembles, looks like, similar to, mimic, ambiguous, confused with, duplicate
        return /resembles|looks like|similar to|ambiguous|confus|duplicate outline|shared silhouette/.test(
          combinedText
        );

      case 'ino-05-ai-difficulty':
        // AI difficulty: transparent, clear, glass, mirror, reflection, glare, camouflage, occluded, low contrast
        return /transparent|clear glass|glass|mirror|reflective|glare|camouflage|occluded|hidden|contrast/.test(
          combinedText
        );

      default:
        return false;
    }
  }
}
