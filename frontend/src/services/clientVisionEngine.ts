import type {
  AnalyzeResponse,
  DetectedObject,
  MissionValidationResult,
  VisionAnalysisResult,
} from '../types';
import { MISSIONS } from '../data/missionsData';

const VISION_BASE_URL = import.meta.env.VITE_VISION_BASE_URL || '/v1';
const VISION_MODEL = 'deepseek-v4-flash';
const VISION_API_KEY = 'fiq-530a72ed3e1458f4fabd9411e9c70cf4';

const CATEGORY_MAP: Record<string, string[]> = {
  writing_instrument: [
    'pen', 'pencil', 'ballpoint', 'marker', 'highlighter', 'crayon', 'stylus',
    'fountain pen', 'felt-tip pen', 'whiteboard marker', 'dry erase marker',
    'gel pen', 'writing tool', 'sharpie', 'lead pencil', 'mechanical pencil', 'chalk',
  ],
  red_object: [
    'red', 'crimson', 'scarlet', 'ruby', 'cherry', 'maroon', 'red apple',
    'red bottle', 'red pen', 'red book', 'red cup', 'red box', 'red cap',
    'red shirt', 'red paper', 'red marker', 'red container',
  ],
  bottle: [
    'bottle', 'water bottle', 'flask', 'thermos', 'tumbler', 'canteen',
    'beverage bottle', 'plastic bottle', 'glass bottle', 'drink container',
    'dispenser', 'reusable bottle', 'hydro flask',
  ],
  round_object: [
    'ball', 'coin', 'tape', 'roll of tape', 'tape roll', 'clock', 'circular lid',
    'lid', 'badge', 'wheel', 'disc', 'disk', 'coaster', 'ring', 'circular button',
    'marble', 'sphere', 'round mirror', 'compact mirror', 'plate',
  ],
  reading_material: [
    'book', 'textbook', 'notebook', 'novel', 'magazine', 'newspaper',
    'brochure', 'flyer', 'pamphlet', 'printed sheet', 'reading book',
    'comic', 'manual', 'notepad', 'paper with text',
  ],
  metal_object: [
    'key', 'keys', 'keychain', 'scissors', 'spoon', 'fork', 'cutlery',
    'paperclip', 'metal ruler', 'coin', 'coins', 'stapler', 'carabiner',
    'metal flask', 'metal bottle', 'stainless steel', 'screw', 'bolt',
    'nut', 'wrench', 'paper clip', 'metal clip', 'silverware',
  ],
  object_with_moving_parts: [
    'scissors', 'stapler', 'retractable pen', 'click pen', 'glasses',
    'eyeglasses', 'spectacles', 'hinge', 'mechanical pencil', 'hole puncher',
    'binder clip', 'spring clamp', 'pliers', 'tongs', 'folding ruler', 'compass',
  ],
  measuring_tool: [
    'ruler', 'tape measure', 'measuring tape', 'caliper', 'set square',
    'protractor', 'triangle ruler', 'architect scale', 'meter stick', 'measuring stick',
  ],
  classroom_object: [
    'whiteboard eraser', 'eraser', 'rubber', 'pencil case', 'pencil box',
    'notebook', 'textbook', 'marker', 'pen', 'pencil', 'glue stick',
    'pencil sharpener', 'sharpener', 'ruler', 'scissors', 'stapler', 'compass',
  ],
  screen_device: [
    'smartphone', 'phone', 'mobile phone', 'iphone', 'android', 'cell phone',
    'tablet', 'ipad', 'smartwatch', 'digital watch', 'watch', 'calculator',
    'laptop', 'computer', 'monitor', 'display', 'screen', 'digital timer',
  ],
  mechanical_device: [
    'stapler', 'hole puncher', 'scissors', 'clamp', 'binder clip', 'clothes peg',
    'pliers', 'retractable pen', 'manual sharpener', 'tweezers', 'spring clip', 'vice',
  ],
  unusual_shape: [
    'origami', 'crumpled paper', 'paper crane', 'irregular keychain',
    'tangled cable', 'tangled wire', 'sculpture', 'abstract shape',
    'folded paper', 'puzzle piece', 'geometric craft', 'irregular polygon',
  ],
  unusual_angle_view: [
    'bottom view', 'axial view', 'end-on view', 'top-down view', 'underside',
    'extreme perspective', 'foreshortened', 'unusual angle', 'oblique angle',
    'extreme close up', 'macro view',
  ],
  confusable_object: [
    'glue stick', 'marker', 'highlighter', 'lipstick', 'vape', 'cylinder container',
    'apple', 'ball', 'calculator', 'phone', 'token', 'coin', 'eraser', 'sponge',
    'stylus', 'pen',
  ],
  difficult_vision_target: [
    'transparent glass', 'glass', 'clear glass', 'water glass', 'mirror',
    'reflection', 'transparent bottle', 'camouflage', 'low contrast',
    'occluded', 'partially hidden', 'shiny metal', 'glare',
  ],
};

function getMissionById(missionId: string) {
  return MISSIONS.find((m) => m.id === missionId);
}

function parseAndSanitizeModelOutput(rawText: string): VisionAnalysisResult {
  let cleaned = rawText.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }

  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    cleaned = jsonMatch[0];
  }

  try {
    const parsed = JSON.parse(cleaned);
    const detectedObjects: DetectedObject[] = Array.isArray(parsed?.detected_objects)
      ? parsed.detected_objects.map((obj: any) => ({
          label: String(obj?.label || 'object'),
          description: String(obj?.description || ''),
          visible_features: Array.isArray(obj?.visible_features)
            ? obj.visible_features.map(String)
            : [],
          confidence_note: obj?.confidence_note ? String(obj.confidence_note) : undefined,
          estimated_color: obj?.estimated_color ? String(obj.estimated_color) : undefined,
          detected_shape: obj?.detected_shape ? String(obj.detected_shape) : undefined,
          category: obj?.category ? String(obj.category) : undefined,
        }))
      : [];

    return {
      detected_objects: detectedObjects,
      image_observations: String(parsed?.image_observations || 'Analyzed image.'),
      ambiguities_or_limitations: Array.isArray(parsed?.ambiguities_or_limitations)
        ? parsed.ambiguities_or_limitations.map(String)
        : [],
      is_simulated: false,
    };
  } catch {
    return {
      detected_objects: [
        {
          label: 'object',
          description: cleaned.slice(0, 150),
          visible_features: ['unspecified silhouette features'],
          confidence_note: 'model output formatted as plain text',
        },
      ],
      image_observations: 'Vision model returned descriptive text.',
      ambiguities_or_limitations: ['Non-standard JSON structure returned by provider'],
      is_simulated: false,
    };
  }
}

function generateSimulatedResult(missionId: string): VisionAnalysisResult {
  const mission = getMissionById(missionId);
  const simulatedDatabase: Record<string, DetectedObject[]> = {
    'exp-01-writing': [
      {
        label: 'ballpoint pen',
        description: 'A blue-ink ballpoint pen with a hexagonal plastic body and pocket clip.',
        visible_features: ['elongated cylindrical barrel', 'conical writing tip', 'pocket clip on cap'],
        estimated_color: 'blue and white',
        detected_shape: 'cylindrical',
        confidence_note: 'High contrast against background',
        category: 'writing_instrument',
      },
    ],
    'exp-02-red': [
      {
        label: 'red notebook',
        description: 'A spiral-bound stationery notebook with a bright red hardcover.',
        visible_features: ['vibrant red hue in RGB spectrum', 'rectangular cover border', 'metal wire binding spine'],
        estimated_color: 'crimson red',
        detected_shape: 'rectangular',
        confidence_note: 'Dominant red color histogram detected',
        category: 'red_object',
      },
    ],
    'exp-03-bottle': [
      {
        label: 'water bottle',
        description: 'A reusable stainless steel water bottle with a screw-on sports cap.',
        visible_features: ['cylindrical liquid container body', 'tapered neck and screw lid', 'flat circular base'],
        estimated_color: 'silver / teal',
        detected_shape: 'cylinder',
        confidence_note: 'Clean edge silhouette detected',
        category: 'bottle',
      },
    ],
    'exp-04-round': [
      {
        label: 'roll of tape',
        description: 'A circular adhesive masking tape roll with a hollow center.',
        visible_features: ['concentric circular outer and inner boundaries', 'uniform circular curvature', 'smooth round perimeter'],
        estimated_color: 'beige',
        detected_shape: 'circular torus',
        confidence_note: 'Curvature Hough transform match',
        category: 'round_object',
      },
    ],
    'exp-05-reading': [
      {
        label: 'textbook',
        description: 'An open educational science book showing printed text columns and diagrams.',
        visible_features: ['parallel horizontal text lines', 'bound paper pages', 'rectangular book frame'],
        estimated_color: 'white and dark ink',
        detected_shape: 'rectangular',
        confidence_note: 'OCR texture detection pattern',
        category: 'reading_material',
      },
    ],
    'inv-01-metal': [
      {
        label: 'metal keys',
        description: 'A pair of brass and nickel-plated door keys on a steel split ring.',
        visible_features: ['specular metallic reflection highlights', 'notched machined blade teeth', 'metallic ring joint'],
        estimated_color: 'metallic silver and gold',
        detected_shape: 'irregular machined key',
        confidence_note: 'Specular reflection analysis indicates metal surface',
        category: 'metal_object',
      },
    ],
    'inv-02-moving-parts': [
      {
        label: 'scissors',
        description: 'A pair of craft scissors with two crossed blades pivoting on a central screw rivet.',
        visible_features: ['fulcrum screw pivot joint', 'dual scissor blades', 'molded finger loops'],
        estimated_color: 'silver blades with blue handles',
        detected_shape: 'articulated X-shape',
        confidence_note: 'Joint articulated assembly detected',
        category: 'object_with_moving_parts',
      },
    ],
    'inv-03-measure-length': [
      {
        label: 'plastic ruler',
        description: 'A 30-centimeter transparent plastic ruler showing printed millimetre graduation markings.',
        visible_features: ['periodic tick mark sequence', 'printed numeric centimeter scale', 'straight calibrated edge'],
        estimated_color: 'clear with black markings',
        detected_shape: 'elongated flat rectangle',
        confidence_note: 'Periodic graduation pattern detected',
        category: 'measuring_tool',
      },
    ],
    'inv-04-classroom': [
      {
        label: 'whiteboard eraser',
        description: 'A felt-lined magnetic whiteboard eraser used for cleaning classroom marker boards.',
        visible_features: ['rectangular foam grip handle', 'dark fibrous felt contact surface', 'stationery proportions'],
        estimated_color: 'blue and black',
        detected_shape: 'rectangular block',
        confidence_note: 'Stationery semantic classification',
        category: 'classroom_object',
      },
    ],
    'inv-05-screen': [
      {
        label: 'smartphone',
        description: 'A modern touchscreen smartphone displaying an active illuminated home screen.',
        visible_features: ['reflective rectangular glass front', 'slim outer bezel boundary', 'illuminated OLED display pixels'],
        estimated_color: 'black glass with illuminated display',
        detected_shape: 'slim rectangular slab',
        confidence_note: 'Aspect ratio 19.5:9 display recognized',
        category: 'screen_device',
      },
    ],
    'ino-01-mechanical': [
      {
        label: 'desk stapler',
        description: 'A metal and plastic desk stapler utilizing a spring-loaded lever mechanism to drive staples.',
        visible_features: ['hinged upper lever arm', 'metal magazine rail and base anvil', 'internal coil spring housing'],
        estimated_color: 'matte black and chrome',
        detected_shape: 'mechanical lever assembly',
        confidence_note: 'Mechanical affordance recognized',
        category: 'mechanical_device',
      },
    ],
    'ino-02-unusual-shape': [
      {
        label: 'origami paper crane',
        description: 'A folded paper crane exhibiting complex 3D geometric folds and sharp triangular wing facets.',
        visible_features: ['multi-faceted creased paper folds', 'asymmetric wing and neck angles', 'non-standard geometric silhouette'],
        estimated_color: 'patterned origami paper',
        detected_shape: 'complex polygonal form',
        confidence_note: 'Out-of-distribution geometry detected',
        category: 'unusual_shape',
      },
    ],
    'ino-03-unusual-angle': [
      {
        label: 'ceramic mug (underside axial view)',
        description: 'A ceramic drinking mug held directly upside-down, revealing its circular bottom rim and hidden handle.',
        visible_features: ['circular concentric base rim', 'foreshortened perspective concealing side wall', 'hidden handle profile'],
        estimated_color: 'white ceramic',
        detected_shape: 'flat circular disc view',
        confidence_note: 'Canonical viewpoint bias challenge detected',
        category: 'unusual_angle_view',
      },
    ],
    'ino-04-confusable': [
      {
        label: 'glue stick (resembles marker)',
        description: 'A twist-up glue stick cylinder whose outer dimensions closely mimic a whiteboard marker.',
        visible_features: ['cylindrical plastic barrel', 'push-on cylinder cap', 'twist base dial'],
        estimated_color: 'white and blue cylinder',
        detected_shape: 'cylinder',
        confidence_note: 'Silhouette ambiguous with dry-erase marker',
        category: 'confusable_object',
      },
    ],
    'ino-05-ai-difficulty': [
      {
        label: 'transparent drinking glass',
        description: 'A clear transparent glass tumbler refracting light and background patterns.',
        visible_features: ['refractive transparency distortion', 'specular highlights on rim edge', 'low boundary contrast against background'],
        estimated_color: 'clear transparent',
        detected_shape: 'tapered glass cylinder',
        confidence_note: 'Challenging boundary segmentation target',
        category: 'difficult_vision_target',
      },
    ],
  };

  const simulatedObjects = simulatedDatabase[missionId] || [
    {
      label: mission?.sampleAnswers[0] || 'everyday object',
      description: `A sample object matching mission criteria for ${mission?.title || 'the active mission'}.`,
      visible_features: mission?.expectedFeatures || ['distinct physical outline', 'defined edges'],
      confidence_note: 'Simulated exhibition detection',
      estimated_color: 'neutral',
      detected_shape: 'standard form',
    },
  ];

  return {
    detected_objects: simulatedObjects,
    image_observations: `[DEMO MODE] Successfully simulated visual analysis for: ${mission?.prompt || missionId}.`,
    ambiguities_or_limitations: [
      'DEMO MODE: This result is simulated and was not generated by a live AI model.',
      mission?.limitationsLesson || 'Simulated analysis for exhibition testing.',
    ],
    is_simulated: true,
  };
}

function evaluateSpecialCriteria(
  missionId: string,
  labels: string[],
  features: string[],
  observations: string
): boolean {
  const combinedText = `${labels.join(' ')} ${features.join(' ')} ${observations}`;

  switch (missionId) {
    case 'exp-02-red':
      return /red|crimson|scarlet|ruby|maroon|burgundy|vermilion/.test(combinedText);
    case 'exp-04-round':
      return /round|circular|circle|sphere|spherical|curved boundary|disc|cylinder cap|coin|ball|tape/.test(combinedText);
    case 'inv-01-metal':
      return /metal|metallic|steel|silver|chrome|brass|bronze|iron|aluminum|aluminium|specular|alloy/.test(combinedText);
    case 'inv-02-moving-parts':
      return /pivot|hinge|joint|scissor|stapler|clicker|fold|spring|blade|retractable|articulated/.test(combinedText);
    case 'inv-03-measure-length':
      return /ruler|measure|graduation|scale|centimeter|inch|tick mark|caliper|measuring/.test(combinedText);
    case 'inv-05-screen':
      return /screen|display|lcd|oled|glass panel|bezel|touchscreen|monitor|phone|calculator|watch/.test(combinedText);
    case 'ino-01-mechanical':
      return /lever|fulcrum|spring|clamp|shear|punch|staple|clip|peg|mechanical|articulation/.test(combinedText);
    case 'ino-02-unusual-shape':
      return /origami|crumple|folded|irregular|asymmetric|creased|tangled|non-standard|complex geometry/.test(combinedText);
    case 'ino-03-unusual-angle':
      return /angle|perspective|foreshorten|axial|bottom|underside|top-down|profile|unusual view|tilted/.test(combinedText);
    case 'ino-04-confusable':
      return /resembles|looks like|similar to|ambiguous|confus|duplicate outline|shared silhouette/.test(combinedText);
    case 'ino-05-ai-difficulty':
      return /transparent|clear glass|glass|mirror|reflective|glare|camouflage|occluded|hidden|contrast/.test(combinedText);
    default:
      return false;
  }
}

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

function validateMission(
  missionId: string,
  vision: VisionAnalysisResult,
  hintUsed: boolean,
  isDemo: boolean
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

  let matchedCategory: string | undefined;
  let matchedObject: string | undefined;
  let isMatch = false;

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

  if (!isMatch) {
    isMatch = evaluateSpecialCriteria(mission.id, allLabels, allFeatures, observations);
    if (isMatch) {
      matchedCategory = mission.expectedCategories[0];
      matchedObject = primaryObject?.label || 'Target candidate';
    }
  }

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

export async function analyzeImageClientSide(params: {
  image: string;
  missionId: string;
  hintUsed: boolean;
  demoMode: boolean;
}): Promise<AnalyzeResponse> {
  const { image, missionId, hintUsed, demoMode } = params;

  if (demoMode) {
    const vision = generateSimulatedResult(missionId);
    const validation = validateMission(missionId, vision, hintUsed, true);
    return { success: true, vision, validation };
  }

  const dataUri = image.startsWith('data:image/') ? image : `data:image/jpeg;base64,${image}`;

  const systemPrompt = `You are an educational AI Computer Vision Analyzer for a school STEM exhibition (TEGAS AI Vision Challenge).
Students present everyday physical objects to the camera.
Rules:
- Only report physical objects that are clearly visible and actively presented in the foreground.
- Do NOT guess, hallucinate, or mention objects that are not clearly visible.
- If no distinct object is presented (e.g., empty room, blank wall, empty desk, only a person's face/background, or too blurry/dark), return "detected_objects": [].
Return ONLY a valid JSON object matching:
{
  "detected_objects": [
    {
      "label": "object name",
      "description": "brief description",
      "visible_features": ["feature 1", "feature 2"],
      "confidence_note": "clarity note",
      "estimated_color": "color",
      "detected_shape": "shape"
    }
  ],
  "image_observations": "scene description",
  "ambiguities_or_limitations": ["visual limitations observed"]
}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 35000);

  try {
    const response = await fetch(`${VISION_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${VISION_API_KEY}`,
      },
      body: JSON.stringify({
        model: VISION_MODEL,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: systemPrompt },
              { type: 'image_url', image_url: { url: dataUri } },
            ],
          },
        ],
        max_tokens: 2000,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Vision gateway API returned status ${response.status}: ${errorText}`);
    }

    const data: any = await response.json();
    const msg = data.choices?.[0]?.message;
    let content = msg?.content || '';
    if (!content.trim() && msg?.reasoning_content) {
      content = msg.reasoning_content;
    }
    if (!content.trim()) {
      content = '{}';
    }

    const vision = parseAndSanitizeModelOutput(content);
    const validation = validateMission(missionId, vision, hintUsed, false);

    return { success: true, vision, validation };
  } catch (err: any) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new Error('Analysis timed out. The vision server took too long to respond. Please try again.');
    }
    if (err instanceof TypeError || err.message?.includes('Failed to fetch') || err.message?.includes('NetworkError')) {
      throw new Error(
        'Cloud AI blocked by browser CORS policy on rootsys.cloud. Switch to Local AI (in-browser) or Demo Mode, or run the local backend server.'
      );
    }
    throw new Error(err.message || 'Unable to connect to vision service.');
  }
}
