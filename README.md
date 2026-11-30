# TEGAS AI Vision Challenge 🔬👁️

> **Interactive Educational STEM Web Application**  
> Developed for school STEM exhibitions and educational programmes under **Tabung Ekonomi Gagasan Anak Sarawak (TEGAS)**, Sarawak, Malaysia.

---

## 1. Project Overview

The **TEGAS AI Vision Challenge** is a modern, interactive STEM web application designed to help primary and secondary school students understand how artificial intelligence and computer vision perceive the physical world.

Students are given real-world object recognition missions (e.g. *"Find something used for writing"*, *"Find something made of metal"*, *"Find an object that could confuse an AI model"*). By presenting everyday objects to a webcam or uploading a photo, students observe:
1. **How AI recognises objects:** Feature extraction, edge contours, RGB color histograms, and geometric primitives.
2. **How AI interprets images:** Multimodal neural network embeddings and structured descriptions.
3. **Why AI makes mistakes:** Limitations caused by specular reflections, viewpoint angles, lighting, transparent materials, and camouflage.
4. **Human & AI collaboration:** Why critical human judgment and contextual validation remain essential.

The application features a sleek **Technology Laboratory Aesthetic** (deep navy backgrounds, electric cyan accents, subtle radar sweeps, high-contrast typography, and celebratory confetti animations) tailored for large interactive displays at science exhibitions.

---

## 2. Key Features

- 🎮 **3 Difficulty Tiers (15 Complete Missions):**
  - **Level 1: Explorer** (Primary Ages 7–10) — Everyday stationery, colors, shapes, bottles, reading materials.
  - **Level 2: Inventor** (Upper Primary / Junior Ages 10–13) — Metallic surfaces, moving parts, length measurement, classroom utility, digital screens.
  - **Level 3: Innovator** (Secondary Ages 13–18) — Mechanical affordances, complex geometries, non-canonical camera angles, visual chameleons, and computer vision failure modes.
- 💡 **Integrated Hint System:** Clues available on demand (awards 70 pts instead of 100 pts upon use).
- 🏆 **Dynamic Scoring Engine:** +100 pts base per mission, +70 pts with hint, 0 pts on inconclusive/failed attempts (no penalty), and a **+200 pts bonus** for completing all missions in a tier.
- 🛡️ **Exhibition-Safe Privacy Architecture:**
  - Ephemeral processing: single captured frame analyzed in memory; never stored to disk or database.
  - Camera is activated only on student command.
  - Automatic hardware track teardown (`track.stop()`) on unmount or cancellation.
  - No personal student data, emails, or school IDs collected.
- 🤖 **Multi-Provider AI Vision Integration:**
  - Pluggable backend architecture supporting **Google Gemini** (`gemini-2.5-flash`), **OpenAI** (`gpt-4o-mini`), or custom VLMs.
  - Server-side trusted **Mission Validator** prevents prompt injection or arbitrary client-side score forgery.
- 🧪 **Zero-Config Demo Mode:**
  - Fully functional simulation engine out-of-the-box without requiring an API key.
  - Clearly labelled simulated responses for exhibitions and classroom demos.
- 🏅 **Device-Local Leaderboard:**
  - Local rankings persisted in browser `localStorage`.
  - Option to clear local records at any time.

---

## 3. Technology Stack

- **Frontend:**
  - React 19 + TypeScript
  - Vite 8
  - Tailwind CSS v4 (with `@tailwindcss/vite`)
  - Lucide React icons
  - Canvas Confetti
- **Backend:**
  - Node.js (v18+)
  - Express
  - TypeScript
  - Zod (schema validation)
  - `@google/genai` & `@google/generative-ai`
  - Vitest (unit testing)

---

## 4. Project Structure

```
tegas-ai-vision-challenge/
├── frontend/                     # React + Vite + Tailwind frontend application
│   ├── src/
│   │   ├── components/           # UI components (Camera, Reticle, Overlay, Modals)
│   │   ├── pages/                # Home, Difficulty, ChallengeGame, Results
│   │   ├── services/             # API client & local leaderboard storage
│   │   ├── data/                 # 15 Complete STEM missions
│   │   ├── types/                # TypeScript interface definitions
│   │   ├── App.tsx               # Main state coordinator
│   │   ├── index.css             # Tech lab styling & animations
│   │   └── main.tsx
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── backend/                      # Node.js + Express + TypeScript API server
│   ├── src/
│   │   ├── routes/               # API routes (/analyze, /missions, /health)
│   │   ├── services/             # visionService, missionValidator, scoringService
│   │   ├── middleware/           # rateLimiter, errorHandler
│   │   ├── schemas/              # Zod validation schemas
│   │   ├── data/                 # Server-side trusted mission definitions
│   │   ├── types/                # Shared TypeScript types
│   │   ├── app.ts                # Express app configuration
│   │   └── server.ts             # Server entrypoint
│   ├── tests/                    # Vitest unit test suites
│   ├── package.json
│   └── tsconfig.json
│
├── .env.example                  # Environment configuration template
├── .gitignore
├── package.json                  # Root workspace orchestration scripts
└── README.md
```

---

## 5. Quick Start & 1-Click Launchers

You can run both Frontend and Backend simultaneously with a single click or command:

### 🌟 1-Click Launchers (Simultaneous Startup)

- **macOS (Finder Double-Click):**  
  Double-click **`run.command`** in Finder. It automatically checks dependencies, launches both backend and frontend, and opens your browser to `http://localhost:5173`.
- **Terminal (macOS / Linux):**  
  Run `./start.sh` or `npm start`
- **Windows (File Explorer Double-Click):**  
  Double-click **`start.bat`**

---

### Manual Setup & Commands

### Prerequisites
- [Node.js](https://nodejs.org/) v18.0.0 or higher
- npm v9 or higher

### Step 1: Install Dependencies
From the project root:
```bash
# Install root orchestration tools
npm install

# Install frontend dependencies
npm install --prefix frontend

# Install backend dependencies
npm install --prefix backend
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `backend/.env`:
```bash
cp .env.example backend/.env
```

Edit `backend/.env`:
```env
PORT=5001
CLIENT_ORIGIN=http://localhost:5173
VISION_PROVIDER=gemini
VISION_MODEL=gemini-2.5-flash

# OPTIONAL: Insert your Gemini API Key for live AI analysis.
# Leave blank to run automatically in DEMO / SIMULATION MODE!
VISION_API_KEY=
```

### Step 3: Run Development Servers
Run both backend and frontend concurrently with a single command:
```bash
npm run dev
```

- **Frontend:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:5001](http://localhost:5001)
- **Health Check:** [http://localhost:5001/api/health](http://localhost:5001/api/health)

---

## 6. AI Vision Configuration

### Option A: Demo / Simulation Mode (Default)
If `VISION_API_KEY` is not provided, the application runs in **Demo Mode**.
- No external network API calls or paid tokens required.
- Provides realistic, mission-tailored object detection, bounding features, and limitations.
- Outputs are tagged with a prominent badge:  
  `"DEMO MODE: This result is simulated and was not generated by a live AI model."`

### Option B: Live Google Gemini Vision
To enable real multimodal vision analysis using Google Gemini:
1. Obtain an API key from [Google AI Studio](https://aistudio.google.com/).
2. In `backend/.env`:
   ```env
   VISION_PROVIDER=gemini
   VISION_MODEL=gemini-2.5-flash
   VISION_API_KEY=your_gemini_api_key_here
   ```
3. Restart the backend. The health status and frontend badge will switch to `LIVE AI`.

### Option C: OpenAI Vision
1. In `backend/.env`:
   ```env
   VISION_PROVIDER=openai
   VISION_MODEL=gpt-4o-mini
   VISION_API_KEY=your_openai_api_key_here
   ```

---

## 7. Running Unit Tests

Comprehensive unit tests cover server-side mission validation, category mappings, feature deductions, hint penalties, and session bonus calculations:

```bash
# Run backend test suite
npm run test --prefix backend
```

Expected result:
```
✓ tests/scoring.test.ts (6 tests)
✓ tests/missionValidator.test.ts (6 tests)
Test Files  2 passed (2)
Tests       12 passed (12)
```

---

## 8. Exhibition Kiosk Deployment Guide

For running at a physical TEGAS exhibition or school event:

1. **Full-Screen Browser Mode:**  
   Open Google Chrome or Microsoft Edge on a laptop/kiosk connected to the display, open `http://localhost:5173`, and press `F11` (or `Cmd+Ctrl+F` on macOS) for kiosk full-screen view.
2. **Camera Permissions:**  
   Grant camera permissions once on the browser for localhost. The application will manage activating and releasing the stream seamlessly between missions.
3. **Fallback Photo Upload:**  
   If a camera is not attached, students can use the "Upload Image" tab to upload sample photos or drag-and-drop pictures.
4. **Clearing Leaderboards Between Sessions:**  
   Click the **Leaderboard** button on the navbar and select **"Clear Local Records"** to reset the scores for a new group of students.

---

## 9. Privacy & Ethics Statement

The TEGAS AI Vision Challenge was specifically architected for educational environments with strict privacy safeguards:
- **No Continuous Streaming:** Camera feeds remain local in the browser canvas; only the single user-captured still snapshot is transmitted for analysis.
- **No Persistent Image Storage:** Images are held in temporary memory during analysis and immediately discarded.
- **No Personal Identifiers:** Student accounts, emails, or personal data are never requested or stored.
- **Educational Caveats:** The application emphasizes that vision models generate statistical predictions, not infallible ground truth, encouraging critical thinking among students.

---

## 10. License & Credits

Developed for the **TEGAS (Tabung Ekonomi Gagasan Anak Sarawak)** STEM Educational Showcase.  
Inspiring the next generation of Sarawakian innovators in Artificial Intelligence, Computer Vision, and Robotics. 🚀
