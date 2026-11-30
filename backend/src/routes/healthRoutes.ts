import { Router, Request, Response } from 'express';
import { VisionService } from '../services/visionService.js';

const router = Router();
const visionService = new VisionService();

router.get('/health', (_req: Request, res: Response) => {
  const providerInfo = visionService.getProviderInfo();
  res.json({
    status: 'ok',
    service: 'TEGAS AI Vision Challenge Backend',
    timestamp: new Date().toISOString(),
    aiProvider: {
      provider: providerInfo.provider,
      model: providerInfo.model,
      isLiveConfigured: providerInfo.isLiveConfigured,
      demoModeAvailable: true,
    },
  });
});

export default router;
