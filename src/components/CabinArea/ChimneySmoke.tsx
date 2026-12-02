import { useEffect, useRef } from "react";

type SmokeWisp = {
  age: number;
  lifetime: number;
  drift: number;
  phase: number;
  opacity: number;
  lobes: { x: number; y: number; size: number }[];
};

function createSmokeBrush() {
  const brush = document.createElement("canvas");
  brush.width = 64;
  brush.height = 64;
  const context = brush.getContext("2d");
  if (!context) return null;

  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(162, 154, 141, 0.9)");
  gradient.addColorStop(0.38, "rgba(171, 163, 151, 0.64)");
  gradient.addColorStop(0.7, "rgba(184, 176, 163, 0.23)");
  gradient.addColorStop(1, "rgba(184, 176, 163, 0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);

  return brush;
}

function createWisp(): SmokeWisp {
  return {
    age: 0,
    lifetime: 4.3 + Math.random() * 1.6,
    drift: 0.30 + Math.random() * 0.19,
    phase: Math.random() * Math.PI * 2,
    opacity: 0.24 + Math.random() * 0.13,
    lobes: [
      { x: 0, y: 0, size: 1 },
      { x: -0.36 - Math.random() * 0.52, y: -0.48, size: 0.55 + Math.random() * 0.35 },
      { x: 0.34, y: Math.random() * 0.6 - 0.23, size: 0.44 + Math.random() * 0.28 },
    ],
  };
}

export function ChimneySmoke() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const brush = createSmokeBrush();
    if (!canvas || !context || !brush) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wisps: SmokeWisp[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let previousTime: number | null = null;
    let nextWispIn = 0;

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const pixelRatio = Math.min(window.devicePixelRatio, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const draw = (time: number) => {
      const elapsed = Math.min((time - (previousTime ?? time)) / 1000, 0.05);
      previousTime = time;
      nextWispIn -= elapsed;

      if (nextWispIn <= 0) {
        wisps.push(createWisp());
        nextWispIn += 0.15 + Math.random() * 0.11;
      }

      context.clearRect(0, 0, width, height);
      for (let index = wisps.length - 1; index >= 0; index--) {
        const wisp = wisps[index];
        wisp.age += elapsed;
        const rise = wisp.age / wisp.lifetime;
        if (rise >= 1) {
          wisps.splice(index, 1);
          continue;
        }

        const sway = Math.sin(wisp.age * 2 + wisp.phase) * rise * 0.055;
        const x = width * (0.8 - wisp.drift * rise ** 1.35 + sway);
        const y = height * (0.995 - rise * 0.87);
        const radius = height * (0.032 + rise * 0.20);
        context.globalAlpha = Math.min(1, rise * 14) * (1 - rise) ** 1.65 * wisp.opacity;

        for (const lobe of wisp.lobes) {
          const size = radius * lobe.size;
          context.drawImage(brush, x + lobe.x * radius - size, y + lobe.y * radius - size, size * 2, size * 2);
        }
      }

      frame = window.requestAnimationFrame(draw);
    };

    const updateMotion = () => {
      window.cancelAnimationFrame(frame);
      previousTime = null;
      nextWispIn = 0;
      wisps.length = 0;
      context.clearRect(0, 0, width, height);
      if (!reducedMotion.matches) frame = window.requestAnimationFrame(draw);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    reducedMotion.addEventListener("change", updateMotion);
    resize();
    updateMotion();

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      reducedMotion.removeEventListener("change", updateMotion);
    };
  }, []);

  return <canvas ref={canvasRef} className="chimney-smoke" aria-hidden="true" />;
}
