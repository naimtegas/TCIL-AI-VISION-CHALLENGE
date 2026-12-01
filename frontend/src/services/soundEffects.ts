// Lightweight Web Audio API sound effects (zero external audio files)

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playTone(
  frequency: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.14,
  delaySec = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);

  gain.gain.setValueAtTime(0.001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + durationSec + 0.02);
}

export function playCountdownTick(isFinal = false): void {
  if (isFinal) {
    playTone(880, 0.16, 'triangle', 0.18);
  } else {
    playTone(523.25, 0.09, 'sine', 0.12);
  }
}

export function playShutterSound(): void {
  playTone(1046.5, 0.05, 'square', 0.08);
  playTone(659.25, 0.07, 'triangle', 0.08, 0.03);
}

export function playSuccessChime(streak = 1): void {
  const boost = Math.min(streak - 1, 4) * 35;
  playTone(523.25 + boost, 0.14, 'triangle', 0.14, 0);
  playTone(659.25 + boost, 0.14, 'triangle', 0.14, 0.09);
  playTone(783.99 + boost, 0.24, 'triangle', 0.16, 0.18);
}

export function playGentleRetry(): void {
  playTone(349.23, 0.14, 'sine', 0.11, 0);
  playTone(293.66, 0.2, 'sine', 0.11, 0.11);
}

export function playVictoryFanfare(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    playTone(freq, i === notes.length - 1 ? 0.36 : 0.14, 'triangle', 0.15, i * 0.1);
  });
}
