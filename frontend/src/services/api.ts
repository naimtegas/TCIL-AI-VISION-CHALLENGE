import type { AnalyzeResponse } from '../types';
import { analyzeImageClientSide } from './clientVisionEngine';

const API_BASE = import.meta.env.VITE_API_URL || '';

export interface HealthStatus {
  status: string;
  aiProvider: {
    provider: string;
    model: string;
    isLiveConfigured: boolean;
    demoModeAvailable: boolean;
  };
}

function isLocalBackendEnvironment(): boolean {
  if (typeof window === 'undefined') return false;
  const { protocol, hostname } = window.location;
  if (protocol === 'file:') return false;
  return hostname === 'localhost' || hostname === '127.0.0.1';
}

export async function checkBackendHealth(): Promise<HealthStatus | null> {
  if (isLocalBackendEnvironment() || API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/api/health`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('Backend service offline, using browser-direct Vision AI:', err);
    }
  }

  return {
    status: 'ok',
    aiProvider: {
      provider: 'openai',
      model: 'deepseek-v4-flash',
      isLiveConfigured: true,
      demoModeAvailable: true,
    },
  };
}

export async function submitImageForAnalysis(params: {
  image: string;
  missionId: string;
  hintUsed: boolean;
  demoMode: boolean;
}): Promise<AnalyzeResponse> {
  const { image, missionId, hintUsed, demoMode } = params;

  if (isLocalBackendEnvironment() || API_BASE) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 35000);

      const res = await fetch(`${API_BASE}/api/vision/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image,
          missionId,
          hintUsed,
          demoMode,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (res.ok) {
        const data: AnalyzeResponse = await res.json();
        return data;
      }

      // If backend returned 404/405 (static host) or 5xx, fall back to client-side
      if (res.status !== 404 && res.status !== 405 && res.status < 500) {
        const errorJson = await res.json().catch(() => ({}));
        throw new Error(errorJson.error || `Server responded with status ${res.status}`);
      }
    } catch (error: any) {
      if (
        !error.message?.includes('Failed to fetch') &&
        !error.message?.includes('NetworkError') &&
        error.name !== 'AbortError'
      ) {
        throw error;
      }
      // Otherwise fall back to direct browser-side Vision AI
    }
  }

  return analyzeImageClientSide({ image, missionId, hintUsed, demoMode });
}
