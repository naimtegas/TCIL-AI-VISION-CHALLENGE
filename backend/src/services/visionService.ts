import { GoogleGenAI } from '@google/genai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { VisionAnalysisResult, DetectedObject } from '../types/index.js';
import { getMissionById } from '../data/missions.js';
import { modelVisionOutputSchema } from '../schemas/visionSchemas.js';

export interface VisionOptions {
  image: string; // base64 string or data URL
  missionId: string;
  hintUsed?: boolean;
  demoMode?: boolean;
}

export class VisionService {
  private provider: string;
  private apiKey?: string;
  private modelName: string;
  private baseUrl: string;

  constructor() {
    this.provider = (process.env.VISION_PROVIDER || 'openai').toLowerCase();
    this.apiKey = process.env.VISION_API_KEY || process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY;
    this.modelName = process.env.VISION_MODEL || 'hy4-preview';
    this.baseUrl = (process.env.VISION_BASE_URL || 'https://rootsys.cloud/v1').replace(/\/+$/, '');
  }

  public isLiveConfigured(): boolean {
    const key = this.apiKey || process.env.VISION_API_KEY || process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY;
    return Boolean(key && key.trim().length > 5);
  }

  public getProviderInfo() {
    return {
      provider: process.env.VISION_PROVIDER || this.provider,
      model: process.env.VISION_MODEL || this.modelName,
      baseUrl: process.env.VISION_BASE_URL || this.baseUrl,
      isLiveConfigured: this.isLiveConfigured(),
    };
  }

  /**
   * Main entry point to analyze an image for a given mission.
   */
  public async analyzeImage(options: VisionOptions): Promise<VisionAnalysisResult> {
    const { image, missionId, demoMode } = options;

    // If demo mode is explicitly requested or if no API key is provided, use simulated demo engine
    if (demoMode || !this.isLiveConfigured()) {
      return this.generateSimulatedResult(missionId);
    }

    // Call configured live provider with timeout
    try {
      if (this.provider === 'gemini') {
        return await this.analyzeWithGemini(image, missionId);
      } else {
        // Defaults to OpenAI-compatible vision endpoint (e.g. rootsys.cloud)
        return await this.analyzeWithOpenAI(image, missionId);
      }
    } catch (error: any) {
      console.error('[VisionService] Live AI provider error:', error?.message || error);
      throw new Error(`Vision AI service error: ${error?.message || 'Failed to analyze image'}`);
    }
  }

  /**
   * Google Gemini vision analysis
   */
  private async analyzeWithGemini(imageBase64: string, _missionId: string): Promise<VisionAnalysisResult> {
    // Clean base64 and mime type
    let mimeType = 'image/jpeg';
    let rawBase64 = imageBase64;

    const dataUrlMatch = imageBase64.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
    if (dataUrlMatch) {
      mimeType = dataUrlMatch[1];
      rawBase64 = dataUrlMatch[2];
    }

    const systemPrompt = `You are an educational AI Computer Vision Analyzer for a school STEM exhibition (TEGAS AI Vision Challenge).
Students present everyday physical objects to the camera.
Your task:
1. Examine the image and identify only prominent physical object(s) actively presented in the foreground.
2. Describe visible features (shape, edges, color, materials, parts) objectively.
3. Note any ambiguities (lighting, angle, glare, blur, transparency).
4. Do NOT guess, hallucinate, or mention objects that are not clearly visible. If no distinct object is presented (e.g., empty room, blank wall, empty desk, or too blurry/dark), return "detected_objects": [].

Respond ONLY with valid JSON matching this schema:
{
  "detected_objects": [
    {
      "label": "short lower-case name of object (e.g. 'ballpoint pen', 'water bottle', 'metal scissors')",
      "description": "brief 1-sentence description of the object in the photo",
      "visible_features": ["feature 1", "feature 2", "feature 3"],
      "confidence_note": "brief note on how clear or certain the silhouette is (e.g. 'clearly visible', 'partially occluded')",
      "estimated_color": "dominant color (e.g. 'red', 'metallic silver', 'blue')",
      "detected_shape": "basic geometry (e.g. 'cylindrical', 'circular', 'rectangular')"
    }
  ],
  "image_observations": "A 1-2 sentence overall summary of the scene and main object.",
  "ambiguities_or_limitations": ["Any limitation such as shadow, low contrast, glare, or unusual perspective"]
}`;

    // Initialize Generative AI client
    const genAI = new GoogleGenerativeAI(this.apiKey!);
    const model = genAI.getGenerativeModel({
      model: this.modelName,
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    // Run with 18s timeout
    const result = await Promise.race([
      model.generateContent([
        systemPrompt,
        {
          inlineData: {
            data: rawBase64,
            mimeType: mimeType,
          },
        },
      ]),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('AI Vision model request timed out after 18 seconds')), 18000)
      ),
    ]);

    const responseText = result.response.text();
    return this.parseAndSanitizeModelOutput(responseText);
  }

  /**
   * OpenAI vision analysis fallback support
   */
  private async analyzeWithOpenAI(imageBase64: string, _missionId: string): Promise<VisionAnalysisResult> {
    let dataUri = imageBase64;
    if (!dataUri.startsWith('data:image/')) {
      dataUri = `data:image/jpeg;base64,${imageBase64}`;
    }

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
      const endpoint = `${this.baseUrl}/chat/completions`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.modelName || 'hy4-preview',
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: systemPrompt,
                },
                {
                  type: 'image_url',
                  image_url: { url: dataUri },
                },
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
      const choice = data.choices?.[0];
      const msg = choice?.message;
      let content = msg?.content || '';
      // If content is empty or only whitespace, check reasoning_content
      if (!content.trim() && msg?.reasoning_content) {
        content = msg.reasoning_content;
      }
      if (!content.trim()) {
        content = '{}';
      }
      return this.parseAndSanitizeModelOutput(content);
    } catch (err: any) {
      clearTimeout(timeoutId);
      throw err;
    }
  }

  /**
   * Safely parses JSON output from models, removing markdown fences or preambles if needed.
   */
  private parseAndSanitizeModelOutput(rawText: string): VisionAnalysisResult {
    let cleaned = rawText.trim();
    if (cleaned.startsWith('```json')) {
      cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    // Extract JSON object if model included explanation text before or after
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      cleaned = jsonMatch[0];
    }

    try {
      const parsed = JSON.parse(cleaned);
      const validated = modelVisionOutputSchema.parse(parsed);

      return {
        detected_objects: validated.detected_objects,
        image_observations: validated.image_observations,
        ambiguities_or_limitations: validated.ambiguities_or_limitations,
        is_simulated: false,
      };
    } catch (err: any) {
      console.warn('[VisionService] Fallback parsing needed for text:', rawText);
      // Construct safe fallback representation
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

  /**
   * Demo Mode Generator:
   * Generates realistic simulated computer vision observations tailored to the mission.
   * Clearly marked as simulated so users know it is demo mode.
   */
  public generateSimulatedResult(missionId: string): VisionAnalysisResult {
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
}
