import { Router, Request, Response } from 'express';
import { MISSIONS, getMissionById, getMissionsByDifficulty } from '../data/missions.js';
import { validateRequestSchema } from '../schemas/visionSchemas.js';
import { MissionValidator } from '../services/missionValidator.js';

const router = Router();

// GET /api/missions - Return all or filtered by difficulty
router.get('/missions', (req: Request, res: Response) => {
  const { difficulty } = req.query;

  if (typeof difficulty === 'string') {
    const filtered = getMissionsByDifficulty(difficulty);
    res.json({
      success: true,
      count: filtered.length,
      missions: filtered,
    });
    return;
  }

  res.json({
    success: true,
    count: MISSIONS.length,
    missions: MISSIONS,
  });
});

// GET /api/missions/:id - Return a specific mission
router.get('/missions/:id', (req: Request, res: Response) => {
  const mission = getMissionById(req.params.id);

  if (!mission) {
    res.status(404).json({
      success: false,
      error: `Mission '${req.params.id}' was not found.`,
    });
    return;
  }

  res.json({
    success: true,
    mission,
  });
});

// POST /api/mission/validate - Standalone validation endpoint
router.post('/mission/validate', (req: Request, res: Response) => {
  const validationResult = validateRequestSchema.safeParse(req.body);

  if (!validationResult.success) {
    res.status(400).json({
      success: false,
      error: validationResult.error.errors.map(e => e.message).join(', '),
    });
    return;
  }

  const { missionId, detectedObjects, imageObservations, hintUsed } = validationResult.data;

  const result = MissionValidator.validate(
    missionId,
    {
      detected_objects: detectedObjects,
      image_observations: imageObservations || '',
      ambiguities_or_limitations: [],
    },
    hintUsed,
    false
  );

  res.json({
    success: true,
    result,
  });
});

export default router;
