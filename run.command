#!/bin/bash

# Navigate to the folder containing this script
cd "$(dirname "$0")"

# Institutional Kiosk Banner
echo ""
echo "=========================================================="
echo "   TEGAS AI VISION CHALLENGE - KIOSK LAUNCHER"
echo "   Tabung Ekonomi Gagasan Anak Sarawak (TEGAS)"
echo "   Interactive Educational STEM Web Application"
echo "=========================================================="
echo ""

# 1. Verify Node.js is available
if ! command -v node >/dev/null 2>&1; then
  echo "❌ [ERROR] Node.js is not installed or not found in PATH."
  echo "Please install Node.js (v18 or higher) from https://nodejs.org/"
  echo ""
  read -p "Press Enter to exit..."
  exit 1
fi

echo "✓ Node.js detected: $(node -v)"
echo "✓ npm detected:     $(npm -v)"

# 2. Ensure backend/.env exists
if [ ! -f "backend/.env" ]; then
  if [ -f ".env.example" ]; then
    echo "⚙️  [CONFIG] Copying .env.example to backend/.env..."
    cp .env.example backend/.env
  else
    echo "⚙️  [CONFIG] Creating default backend/.env..."
    cat <<EOF > backend/.env
PORT=5001
CLIENT_ORIGIN=http://localhost:5173
VISION_PROVIDER=openai
VISION_BASE_URL=https://rootsys.cloud/v1
VISION_MODEL=hy4-preview
VISION_API_KEY=fiq-03ca307d58837d9f9e211298a78667e8
EOF
  fi
fi

# 3. Check and install dependencies if missing
if [ ! -d "node_modules" ] || [ ! -d "backend/node_modules" ] || [ ! -d "frontend/node_modules" ]; then
  echo "📦 [SETUP] Installing dependencies (first run only)..."
  npm install
  npm install --prefix backend
  npm install --prefix frontend
fi

# 4. Open default web browser after short delay
(
  sleep 2
  if command -v open >/dev/null 2>&1; then
    open "http://localhost:5173"
  elif command -v xdg-open >/dev/null 2>&1; then
    xdg-open "http://localhost:5173"
  fi
) &

echo ""
echo "🚀 [LAUNCHING] Starting Backend (Port 5001) & Frontend (Port 5173)..."
echo "🌐 Browser will open automatically at: http://localhost:5173"
echo "⌨️  Press [Ctrl + C] anytime to stop both servers."
echo "----------------------------------------------------------"
echo ""

# 5. Start both concurrently
npm run dev
