import { useEffect, useRef, type CSSProperties } from "react";
import "./SnowEffect.css";

type SnowEffectProps = {
  progress: number | null;
  behindPanels?: boolean;
};

type Snowflake = {
  x: number;
  y: number;
  radius: number;
  fallSpeed: number;
  drift: number;
  phase: number;
  opacity: number;
};

const SNOW_FADE_OUT_MS = 2_500;

export function SnowEffect({ progress, behindPanels = false }: SnowEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const updateSnow = useRef<((progress: number | null) => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const flakes: Snowflake[] = [];
    let width = 0;
    let height = 0;
    let frame: number | null = null;
    let lastTime: number | null = null;
    let currentProgress: number | null = null;
    let fadeEndsAt: number | null = null;
    let spawnBudget = 0;

    const resize = () => {
      if (frame === null) return;

      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const pixelRatio = Math.min(window.devicePixelRatio, 1.5);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.fillStyle = "rgba(248, 253, 255, 0.98)";
      context.strokeStyle = "rgba(77, 108, 141, 0.55)";
      context.lineWidth = 0.65;
    };

    const resetSnow = () => {
      if (frame !== null) window.cancelAnimationFrame(frame);
      frame = null;
      lastTime = null;
      flakes.length = 0;
      context.clearRect(0, 0, width, height);
    };

    const drawSnow = (time: number) => {
      frame = null;
      if (reducedMotion.matches || (fadeEndsAt !== null && time >= fadeEndsAt)) {
        resetSnow();
        return;
      }

      const elapsedSeconds = Math.min((time - (lastTime ?? time)) / 1000, 0.05);
      lastTime = time;

      if (currentProgress !== null) {
        const gust = Math.min(1, Math.max(0, (currentProgress - 0.52) * 2.5));
        const density = Math.max(0.4, Math.min(1.5, width / 1100));
        spawnBudget += elapsedSeconds * density * (12 + currentProgress * 22 + gust * 29);

        while (spawnBudget >= 1) {
          const radius = 0.9 + Math.random() * 1.35 + gust * 0.65;
          flakes.push({
            x: Math.random() * width,
            y: -radius - 2 - Math.random() * 16,
            radius,
            fallSpeed: 76 + Math.random() * 48 + gust * 48,
            drift: (Math.random() - 0.42) * (26 + gust * 76),
            phase: Math.random() * Math.PI * 2,
            opacity: 0.5 + Math.random() * 0.45,
          });
          spawnBudget -= 1;
        }
      }

      context.clearRect(0, 0, width, height);

      for (let index = flakes.length - 1; index >= 0; index--) {
        const flake = flakes[index];
        flake.x += flake.drift * elapsedSeconds;
        flake.y += flake.fallSpeed * elapsedSeconds;

        if (flake.y > height + flake.radius) {
          flakes.splice(index, 1);
          continue;
        }

        const sway = Math.sin(time / 600 + flake.phase) * 10;
        context.globalAlpha = flake.opacity;
        context.beginPath();
        context.arc(flake.x + sway, flake.y, flake.radius, 0, Math.PI * 2);
        context.fill();
        context.stroke();
      }

      frame = window.requestAnimationFrame(drawSnow);
    };

    updateSnow.current = (nextProgress) => {
      if (nextProgress !== null && (currentProgress === null || nextProgress < currentProgress)) {
        resetSnow();
        spawnBudget = 3;
      }

      currentProgress = nextProgress;
      fadeEndsAt = nextProgress === null ? performance.now() + SNOW_FADE_OUT_MS : null;

      if (nextProgress !== null && frame === null && !reducedMotion.matches) {
        frame = window.requestAnimationFrame(drawSnow);
        resize();
      }
    };

    window.addEventListener("resize", resize);

    return () => {
      window.removeEventListener("resize", resize);
      resetSnow();
      updateSnow.current = null;
    };
  }, []);

  useEffect(() => {
    updateSnow.current?.(progress);
  }, [progress]);

  return (
    <canvas
      ref={canvasRef}
      className={`snow-effect${progress !== null ? " snow-effect--active" : ""}${behindPanels ? " snow-effect--behind-panels" : ""}`}
      style={{ "--snow-fade-out": `${SNOW_FADE_OUT_MS}ms` } as CSSProperties}
      aria-hidden="true"
    />
  );
}
