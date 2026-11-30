import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import healthRoutes from './routes/healthRoutes.js';
import missionRoutes from './routes/missionRoutes.js';
import visionRoutes from './routes/visionRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  // CORS configuration
  const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
  app.use(
    cors({
      origin: clientOrigin === '*' ? true : [clientOrigin, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Body parser with 15MB limit for image payloads
  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  // Routes
  app.use('/api', healthRoutes);
  app.use('/api', missionRoutes);
  app.use('/api/vision', visionRoutes);

  // Root welcome
  app.get('/', (_req, res) => {
    res.json({
      name: 'TEGAS AI Vision Challenge Backend API',
      version: '1.0.0',
      description: 'Educational STEM vision recognition challenge service',
      docs: '/api/health',
    });
  });

  // Global Error Handler
  app.use(errorHandler);

  return app;
}
