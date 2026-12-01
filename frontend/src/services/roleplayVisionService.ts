import type {
  RoleplayScenario,
  RoleplayPoseEvaluation,
  RoleplayQuizEvaluation,
} from '../types';

const VISION_BASE_URL = import.meta.env.VITE_VISION_BASE_URL || '/v1';
const VISION_MODEL = 'deepseek-v4-flash';
const VISION_API_KEY = 'fiq-530a72ed3e1458f4fabd9411e9c70cf4';

const MYSTERY_GUESS_OPTIONS = [
  'Eating something super sour like a lemon',
  'Getting zapped by static electricity on a doorknob',
  'Stepping barefoot on a sharp toy brick',
  'Catching a giant sleepy yawn',
  'Seeing a sudden scary surprise or pop',
  'Smelling something terrible and stinky',
  'Feeling freezing cold',
  'Tasting super spicy chili',
];

function cleanJson(raw: string): Record<string, unknown> {
  let cleaned = raw.trim();
  const match = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (match) cleaned = match[1].trim();
  const first = cleaned.indexOf('{');
  const last = cleaned.lastIndexOf('}');
  if (first !== -1 && last !== -1 && last > first) {
    cleaned = cleaned.slice(first, last + 1);
  }
  return JSON.parse(cleaned);
}

async function callVisionModel(prompt: string, imageBase64: string): Promise<Record<string, unknown>> {
  const dataUri = imageBase64.startsWith('data:image/')
    ? imageBase64
    : `data:image/jpeg;base64,${imageBase64}`;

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
              { type: 'text', text: prompt },
              { type: 'image_url', image_url: { url: dataUri } },
            ],
          },
        ],
        max_tokens: 900,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Vision API error ${response.status}: ${errorText}`);
    }

    const data: any = await response.json();
    const msg = data.choices?.[0]?.message;
    const content = (msg?.content || msg?.reasoning_content || '{}') as string;
    return cleanJson(content);
  } catch (err: any) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new Error('Analysis timed out. Please try your pose again!');
    }
    throw new Error(err.message || 'Unable to reach Vision AI right now.');
  }
}

export async function evaluateRoleplayPose(params: {
  image: string;
  scenario: RoleplayScenario;
  demoMode: boolean;
}): Promise<RoleplayPoseEvaluation> {
  const { image, scenario, demoMode } = params;

  if (demoMode) {
    return {
      expressionSeen: 'Expressive reaction with clear facial cues',
      gestureSeen: 'Active upper-body / hand pose',
      actingScore: 92,
      matched: true,
      guessedScenario: scenario.variation === 'mystery' ? scenario.title : undefined,
      characterReaction:
        scenario.variation === 'mystery'
          ? `Aha! Judging by your face and hands, I bet it's "${scenario.title}"! (${scenario.characterName} applauds!)`
          : `Brilliant acting! I can clearly see that reaction—${scenario.characterName} gives you 92/100!`,
      coachingTip: 'Demo simulation active—great energy!',
      isSimulated: true,
    };
  }

  if (scenario.variation === 'mystery') {
    const prompt = `You are ${scenario.characterName} (${scenario.characterRole}) hosting a fun STEM exhibition acting game for students.
Look at the person's facial expression AND hand/body gesture in the photo.
IMPORTANT:
- First check if a person's face or hands are clearly visible. If the frame is empty, dark, or shows no person acting, set "person_visible": false and "acting_score": 0.
- Otherwise, describe the exact facial expression and gesture you see, then GUESS which everyday science moment they are acting out!
Possible moments include (or another close guess): ${MYSTERY_GUESS_OPTIONS.join('; ')}.

Return ONLY valid JSON:
{
  "person_visible": true,
  "expression_seen": "short description of eyes/mouth/brows or 'none visible'",
  "gesture_seen": "short description of hands/arms/posture or 'none visible'",
  "guessed_scenario": "your short guess of what happened to them",
  "acting_score": 85,
  "character_reaction": "1-2 fun sentences in character reacting to their pose and stating your guess",
  "coaching_tip": "1 short encouraging tip if expression was subtle"
}`;

    const parsed = await callVisionModel(prompt, image);
    const personVisible = parsed.person_visible !== false;
    const expressionSeen = String(parsed.expression_seen || 'No clear face visible');
    const gestureSeen = String(parsed.gesture_seen || 'No clear gesture visible');
    const guessedScenario = String(parsed.guessed_scenario || '');

    if (!personVisible) {
      return {
        expressionSeen,
        gestureSeen,
        actingScore: 0,
        matched: false,
        guessedScenario: 'No performer visible',
        characterReaction: `Hey, my holo-camera didn't spot anyone in frame! Step in front of the webcam and strike your pose!`,
        coachingTip: 'Center your face and hands in good lighting before the 3-2-1 snap.',
      };
    }

    const haystack = `${guessedScenario} ${expressionSeen} ${gestureSeen} ${String(parsed.character_reaction || '')}`.toLowerCase();
    const matched = scenario.targetKeywords.some((kw) => haystack.includes(kw.toLowerCase()));
    const rawScore = Number(parsed.acting_score);
    const actingScore = Number.isFinite(rawScore)
      ? Math.max(0, Math.min(100, Math.round(rawScore)))
      : matched
      ? 85
      : 45;

    return {
      expressionSeen,
      gestureSeen,
      actingScore: matched ? Math.max(actingScore, 70) : Math.min(actingScore, 55),
      matched,
      guessedScenario: guessedScenario || 'Could not tell yet',
      characterReaction: String(
        parsed.character_reaction ||
          (matched
            ? `Wait—from your expression, did that just happen?! You nailed it!`
            : `Hmm, I guessed "${guessedScenario || 'something else'}"—exaggerate your face and hands a little more!`)
      ),
      coachingTip: String(parsed.coaching_tip || 'Bigger eyebrows and hand movement help AI read emotions!'),
    };
  }

  // Standard "Act the Reaction" mode
  const prompt = `You are ${scenario.characterName} (${scenario.characterRole}) hosting a fun STEM exhibition game where students act out science reactions on webcam.
The student was asked to act out: "${scenario.title}" (${scenario.promptStory}).
Expected visual cues: ${scenario.poseCue}.

Rules:
- First check if a person is clearly visible in front of the camera. If the image is empty, too dark, or shows nobody acting, set "person_visible": false, "matched": false, and "acting_score": 0.
- If a person is visible, honestly check if their facial expression and/or hand/body gesture matches the scenario (be encouraging for students, but do NOT pass a completely blank neutral stare with no effort).
- Score their acting from 0 to 100 based on expression clarity and body/hand commitment.

Return ONLY valid JSON:
{
  "person_visible": true,
  "expression_seen": "short description of facial expression",
  "gesture_seen": "short description of hands/posture",
  "acting_score": 88,
  "matched": true,
  "character_reaction": "1-2 fun, kid-friendly sentences in character describing what you saw",
  "coaching_tip": "1 short tip to score even higher next time"
}`;

  const parsed = await callVisionModel(prompt, image);
  const personVisible = parsed.person_visible !== false;
  const expressionSeen = String(parsed.expression_seen || 'Neutral / unclear');
  const gestureSeen = String(parsed.gesture_seen || 'No gesture detected');

  if (!personVisible) {
    return {
      expressionSeen,
      gestureSeen,
      actingScore: 0,
      matched: false,
      characterReaction: `My lab scanner sees an empty frame! Step into view and show me your ${scenario.title} reaction!`,
      coachingTip: 'Make sure your face and hands are clearly visible inside the camera frame.',
    };
  }

  const rawScore = Number(parsed.acting_score);
  const actingScore = Number.isFinite(rawScore)
    ? Math.max(0, Math.min(100, Math.round(rawScore)))
    : 50;
  const matched = Boolean(parsed.matched) && actingScore >= 50;

  return {
    expressionSeen,
    gestureSeen,
    actingScore,
    matched,
    characterReaction: String(
      parsed.character_reaction ||
        (matched
          ? `Awesome reaction! I saw ${expressionSeen}—total ${scenario.title} energy!`
          : `Almost there! Give me a bigger facial expression or gesture for ${scenario.title}!`)
    ),
    coachingTip: String(parsed.coaching_tip || 'Exaggerating your face and hands makes AI emotion detection much sharper!'),
  };
}

export async function evaluateFingerQuiz(params: {
  image: string;
  scenario: RoleplayScenario;
  demoMode: boolean;
}): Promise<RoleplayQuizEvaluation> {
  const { image, scenario, demoMode } = params;

  if (demoMode) {
    return {
      fingersDetected: scenario.quizCorrectOption,
      isCorrect: true,
      characterReaction: `Demo check: ${scenario.quizCorrectOption} finger(s) detected—spot on!`,
    };
  }

  const prompt = `Look at the person's hand in front of the camera.
They are voting in a quiz by holding up either ONE finger (index finger = 1) or TWO fingers (peace/V sign = 2).
Rules:
- If you clearly see 1 finger held up, set "fingers_detected": 1.
- If you clearly see 2 fingers held up, set "fingers_detected": 2.
- If no hand/fingers are clearly raised (e.g. empty room or unclear), set "fingers_detected": 0.

Return ONLY valid JSON:
{
  "fingers_detected": 1,
  "confidence_note": "brief note on what fingers you saw"
}`;

  const parsed = await callVisionModel(prompt, image);
  const rawCount = Number(parsed.fingers_detected);
  const fingersDetected: 0 | 1 | 2 = rawCount === 1 ? 1 : rawCount === 2 ? 2 : 0;

  if (fingersDetected === 0) {
    return {
      fingersDetected: 0,
      isCorrect: false,
      characterReaction: `I couldn't spot 1 or 2 raised fingers clearly! Hold your hand close to the camera and try again (or tap an answer below).`,
    };
  }

  const isCorrect = fingersDetected === scenario.quizCorrectOption;
  return {
    fingersDetected,
    isCorrect,
    characterReaction: isCorrect
      ? `Saw ${fingersDetected} finger${fingersDetected === 2 ? 's' : ''}! Spot on—${scenario.quizExplanation}`
      : `Saw ${fingersDetected} finger${fingersDetected === 2 ? 's' : ''}, not quite! The answer is Option ${scenario.quizCorrectOption}: ${scenario.quizExplanation}`,
  };
}
