/**
 * Preset STEM Exhibition Test Props
 * Provides instant 1-click test objects with synthesized visual data URLs
 * for environments without a physical camera or for rapid evaluation.
 */

export interface SampleProp {
  id: string;
  name: string;
  category: string;
  description: string;
  generateBase64: () => string;
}

function createOffscreenCanvas(width = 640, height = 480): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  // Dark clean background
  ctx.fillStyle = '#101722';
  ctx.fillRect(0, 0, width, height);
  // Grid background
  ctx.strokeStyle = '#1a2638';
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  return [canvas, ctx];
}

export const SAMPLE_PROPS: SampleProp[] = [
  {
    id: 'prop-pencil',
    name: 'Yellow Wooden Pencil',
    category: 'Writing Instrument',
    description: 'A classic hexagonal wooden pencil with a sharpened graphite tip and pink eraser.',
    generateBase64: () => {
      const [canvas, ctx] = createOffscreenCanvas();
      // Draw pencil body
      ctx.save();
      ctx.translate(320, 240);
      ctx.rotate(-Math.PI / 6);

      // Eraser
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(-200, -18, 35, 36);

      // Metal Ferrule
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-165, -18, 20, 36);

      // Yellow wooden body
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-145, -18, 260, 36);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-145, -6, 260, 12);

      // Sharpened wood cone
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.moveTo(115, -18);
      ctx.lineTo(165, 0);
      ctx.lineTo(115, 18);
      ctx.closePath();
      ctx.fill();

      // Graphite tip
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(150, -6);
      ctx.lineTo(168, 0);
      ctx.lineTo(150, 6);
      ctx.closePath();
      ctx.fill();

      ctx.restore();

      // Text label
      ctx.fillStyle = '#94a3b8';
      ctx.font = '14px monospace';
      ctx.fillText('TEGAS STEM LAB PROBE: WRITING INSTRUMENT #01', 30, 450);

      return canvas.toDataURL('image/jpeg', 0.9);
    },
  },
  {
    id: 'prop-red-apple',
    name: 'Red Apple / Fruit',
    category: 'Red Object',
    description: 'A shiny crimson red apple with stem and green leaf.',
    generateBase64: () => {
      const [canvas, ctx] = createOffscreenCanvas();
      ctx.save();
      ctx.translate(320, 250);

      // Apple body (Red)
      const gradient = ctx.createRadialGradient(-20, -20, 20, 0, 0, 110);
      gradient.addColorStop(0, '#ff3b30');
      gradient.addColorStop(0.7, '#cc1111');
      gradient.addColorStop(1, '#880000');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(-40, 0, 75, 0, Math.PI * 2);
      ctx.arc(40, 0, 75, 0, Math.PI * 2);
      ctx.fill();

      // Apple stem
      ctx.fillStyle = '#78350f';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, -60);
      ctx.quadraticCurveTo(10, -95, 25, -105);
      ctx.stroke();

      // Green Leaf
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(30, -90, 25, 12, Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '14px monospace';
      ctx.fillText('TEGAS STEM LAB PROBE: VIBRANT RED OBJECT #02', 30, 450);

      return canvas.toDataURL('image/jpeg', 0.9);
    },
  },
  {
    id: 'prop-water-bottle',
    name: 'Water Bottle Flask',
    category: 'Vessel / Bottle',
    description: 'A cylindrical stainless steel drinking water bottle with screw cap.',
    generateBase64: () => {
      const [canvas, ctx] = createOffscreenCanvas();
      ctx.save();
      ctx.translate(320, 240);

      // Bottle body (Electric Cyan / Stainless)
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(-45, -70, 90, 190);

      // Bottle neck
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(-28, -115, 56, 45);

      // Bottle cap
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-32, -135, 64, 20);

      // Highlight streak
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fillRect(-30, -65, 15, 180);

      ctx.restore();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '14px monospace';
      ctx.fillText('TEGAS STEM LAB PROBE: DRINKING BOTTLE #03', 30, 450);

      return canvas.toDataURL('image/jpeg', 0.9);
    },
  },
  {
    id: 'prop-stopwatch',
    name: 'Circular Analog Stopwatch',
    category: 'Round Object',
    description: 'A circular chronometer stopwatch with metal casing and dial face.',
    generateBase64: () => {
      const [canvas, ctx] = createOffscreenCanvas();
      ctx.save();
      ctx.translate(320, 245);

      // Top button
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-12, -145, 24, 25);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-18, -155, 36, 12);

      // Outer bezel (round)
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(0, 0, 115, 0, Math.PI * 2);
      ctx.fill();

      // Inner white dial face (round)
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(0, 0, 95, 0, Math.PI * 2);
      ctx.fill();

      // Tick marks
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      for (let i = 0; i < 12; i++) {
        const angle = (i * Math.PI) / 6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * 75, Math.sin(angle) * 75);
        ctx.lineTo(Math.cos(angle) * 90, Math.sin(angle) * 90);
        ctx.stroke();
      }

      // Hands
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(40, -50);
      ctx.stroke();

      // Center pin
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '14px monospace';
      ctx.fillText('TEGAS STEM LAB PROBE: ROUND OBJECT #04', 30, 450);

      return canvas.toDataURL('image/jpeg', 0.9);
    },
  },
  {
    id: 'prop-metal-ruler',
    name: 'Stainless Steel Ruler',
    category: 'Measuring / Metal',
    description: 'A 30-centimeter precision metal ruler with etched metric measurement increments.',
    generateBase64: () => {
      const [canvas, ctx] = createOffscreenCanvas();
      ctx.save();
      ctx.translate(320, 240);

      // Metal blade
      const grad = ctx.createLinearGradient(0, -35, 0, 35);
      grad.addColorStop(0, '#cbd5e1');
      grad.addColorStop(0.5, '#e2e8f0');
      grad.addColorStop(1, '#94a3b8');

      ctx.fillStyle = grad;
      ctx.fillRect(-220, -35, 440, 70);

      // Hanging hole
      ctx.fillStyle = '#101722';
      ctx.beginPath();
      ctx.arc(-195, 0, 10, 0, Math.PI * 2);
      ctx.fill();

      // Measurement tick marks
      ctx.strokeStyle = '#0f172a';
      ctx.fillStyle = '#0f172a';
      ctx.font = '10px monospace';
      for (let x = -160; x <= 200; x += 10) {
        const isMajor = (x + 160) % 50 === 0;
        ctx.lineWidth = isMajor ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(x, -35);
        ctx.lineTo(x, isMajor ? -15 : -25);
        ctx.stroke();
        if (isMajor) {
          ctx.fillText(String((x + 160) / 10), x - 4, -5);
        }
      }

      ctx.restore();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '14px monospace';
      ctx.fillText('TEGAS STEM LAB PROBE: MEASURING TOOL / METAL #05', 30, 450);

      return canvas.toDataURL('image/jpeg', 0.9);
    },
  },
  {
    id: 'prop-scissors',
    name: 'Mechanical Craft Scissors',
    category: 'Moving Parts / Mechanical',
    description: 'Metal scissors with dual pivoted blades and finger loop handles.',
    generateBase64: () => {
      const [canvas, ctx] = createOffscreenCanvas();
      ctx.save();
      ctx.translate(320, 240);

      // Blade 1
      ctx.save();
      ctx.rotate(-0.25);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-20, -8, 170, 14);
      // Handle loop 1
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.ellipse(-70, -25, 45, 25, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Blade 2
      ctx.save();
      ctx.rotate(0.25);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-20, -6, 170, 14);
      // Handle loop 2
      ctx.strokeStyle = '#1d4ed8';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.ellipse(-70, 25, 45, 25, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Pivot Screw
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '14px monospace';
      ctx.fillText('TEGAS STEM LAB PROBE: MOVING MECHANICAL PARTS #06', 30, 450);

      return canvas.toDataURL('image/jpeg', 0.9);
    },
  },
];
