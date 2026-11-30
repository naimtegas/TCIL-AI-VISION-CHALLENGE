import 'dotenv/config';
import { createApp } from './app.js';

const app = createApp();
const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(`  TEGAS AI Vision Challenge Backend Service`);
  console.log(`  Listening on http://localhost:${PORT}`);
  console.log(`  Health Check: http://localhost:${PORT}/api/health`);
  console.log(`  AI Provider: ${process.env.VISION_PROVIDER || 'gemini'} (Model: ${process.env.VISION_MODEL || 'gemini-2.5-flash'})`);
  console.log(`  Mode: ${process.env.VISION_API_KEY ? 'LIVE AI ENABLED' : 'DEMO / SIMULATION MODE'}`);
  console.log(`===================================================`);
});
