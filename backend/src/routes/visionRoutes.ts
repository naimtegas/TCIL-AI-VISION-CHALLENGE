import { Router, Request, Response, NextFunction } from 'express';
import { analyzeRequestSchema } from '../schemas/visionSchemas.js';
import { VisionService } from '../services/visionService.js';
import { MissionValidator } from '../services/missionValidator.js';
import { rateLimiter } from '../middleware/rateLimiter.js';

const router = Router();
const visionService = new VisionService();

// POST /api/vision/analyze - Analyze an image and evaluate against mission rules
router.post('/analyze', rateLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parseResult = analyzeRequestSchema.safeParse(req.body);

    if (!parseResult.success) {
      const errorMsg = parseResult.error.errors.map(e => e.message).join(', ');
      res.status(400).json({
        success: false,
        error: errorMsg,
      });
      return;
    }

    const { image, missionId, hintUsed, demoMode } = parseResult.data;

    // Run vision analysis (either live model or demo simulation)
    const vision = await visionService.analyzeImage({
      image,
      missionId,
      hintUsed,
      demoMode,
    });

    // Run trusted server-side mission validator
    const validation = MissionValidator.validate(
      missionId,
      vision,
      hintUsed,
      Boolean(vision.is_simulated)
    );

    res.json({
      success: true,
      vision,
      validation,
    });
  } catch (error: any) {
    next(error);
  }
});

// GET /api/vision/status - Provider status query
router.get('/status', (_req: Request, res: Response) => {
  res.json({
    success: true,
    ...visionService.getProviderInfo(),
  });
});

export default router;
