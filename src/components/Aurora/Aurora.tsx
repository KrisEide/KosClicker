import { useEffect, useRef } from "react";
import "./Aurora.css";

type Curtain = {
  start: number;
  end: number;
  center: number;
  tilt: number;
  wave: number;
  phase: number;
  driftPerSecond: number;
  height: number;
  opacity: number;
  colors: {
    upper: string;
    body: string;
    rim: string;
  };
};

const curtains: readonly Curtain[] = [
  {
    start: -0.18, end: 1.13, center: 0.44, tilt: -0.15,
    wave: 0.10, phase: 2.5, driftPerSecond: 0.14, height: 0.37, opacity: 0.42,
    colors: { upper: "159 118 229", body: "41 157 220", rim: "106 213 235" },
  },
  {
    start: -0.19, end: 1.10, center: 0.46, tilt: 0.13,
    wave: 0.16, phase: -1.6, driftPerSecond: 0.21, height: 0.39, opacity: 0.76,
    colors: { upper: "112 132 213", body: "51 224 143", rim: "146 254 179" },
  },
  {
    start: 0.26, end: 1.23, center: 0.64, tilt: -0.19,
    wave: 0.13, phase: 0.9, driftPerSecond: -0.16, height: 0.43, opacity: 0.61,
    colors: { upper: "201 118 242", body: "57 184 201", rim: "131 243 208" },
  },
];

function makeRayTexture({ upper, body, rim }: Curtain["colors"]) {
  const ray = document.createElement("canvas");
  ray.width = 10;
  ray.height = 180;
  const context = ray.getContext("2d");
  if (!context) return ray;

  const light = context.createLinearGradient(0, 0, 0, ray.height);
  light.addColorStop(0, `rgb(${upper} / 0)`);
  light.addColorStop(0.22, `rgb(${upper} / 0.19)`);
  light.addColorStop(0.49, `rgb(${body} / 0.26)`);
  light.addColorStop(0.76, `rgb(${body} / 0.56)`);
  light.addColorStop(0.88, `rgb(${rim} / 0.94)`);
  light.addColorStop(0.93, `rgb(${rim} / 0.58)`);
  light.addColorStop(1, `rgb(${rim} / 0)`);
  context.fillStyle = light;
  context.fillRect(0, 0, ray.width, ray.height);

  const profile = context.createLinearGradient(0, 0, ray.width, 0);
  for (let index = 0; index <= 8; index++) {
    const t = index / 8;
    const opacity = Math.sin(t * Math.PI) ** 2;
    profile.addColorStop(t, `rgb(255 255 255 / ${opacity.toFixed(4)})`);
  }
  context.globalCompositeOperation = "destination-in";
  context.fillStyle = profile;
  context.fillRect(0, 0, ray.width, ray.height);
  return ray;
}

function smoothStep(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

function drawCurtain(
  context: CanvasRenderingContext2D,
  ray: HTMLCanvasElement,
  curtain: Curtain,
  width: number,
  height: number,
  time: number,
) {
  const step = Math.max(2, Math.round(width / 330));
  const startX = Math.max(0, Math.floor(curtain.start * width));
  const endX = Math.min(width, Math.ceil(curtain.end * width));
  const drift = time * curtain.driftPerSecond;

  for (let x = startX; x <= endX; x += step) {
    const position = (x / width - curtain.start) / (curtain.end - curtain.start);
    const wave = position * 7.1 + curtain.phase;
    const fold = position * 18.6 - curtain.phase;
    const smallFold = Math.sin(fold * 1.54 - drift * 1.27);
    const sway = Math.sin(wave + drift);
    const edge = height * (
      curtain.center +
      curtain.tilt * (position - 0.5) +
      curtain.wave * sway +
      0.035 * Math.sin(fold - drift * 1.43) +
      0.013 * smallFold
    );
    const length = height * curtain.height * (
      0.73 + 0.15 * Math.sin(wave - drift * 0.65) +
      0.20 * Math.sin(fold * 0.92 + drift) +
      0.10 * smallFold
    );
    const ends = smoothStep(position * 8) * smoothStep((1 - position) * 7);
    const glow = 0.66 + 0.21 * Math.sin(fold + drift * 1.5) + 0.13 * smallFold;
    const striation = 0.78 + 0.11 * Math.sin(position * 131 + drift) +
      0.07 * Math.sin(position * 277 - drift * 0.6) +
      0.04 * Math.sin(position * 641 + drift * 1.15);

    // The pale lower edge stays defined while the rays dissolve upward.
    context.globalAlpha = curtain.opacity * ends * glow * striation;
    context.drawImage(ray, x - step, edge - length, step * 2, length);
  }
}

export function Aurora({ isActive }: { isActive: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = isActive ? canvas?.getContext("2d") : null;
    if (!canvas || !context) return;

    const sky = canvas;
    const paint = context;
    const rays = curtains.map(({ colors }) => makeRayTexture(colors));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const startedAt = performance.now();
    let lastFrameAt = 0;
    let frame = 0;

    function drawScene(time: number) {
      paint.clearRect(0, 0, sky.width, sky.height);
      paint.globalCompositeOperation = "screen";
      curtains.forEach((curtain, index) => {
        drawCurtain(paint, rays[index], curtain, sky.width, sky.height, time);
      });
    }

    function animate(now: number) {
      if (now - lastFrameAt >= 30) {
        drawScene((now - startedAt) / 1000);
        lastFrameAt = now;
      }
      frame = requestAnimationFrame(animate);
    }

    function resize() {
      const rasterScale = Math.min(1, 1100 / Math.max(1, sky.clientWidth));
      sky.width = Math.max(1, Math.round(sky.clientWidth * rasterScale));
      sky.height = Math.max(1, Math.round(sky.clientHeight * rasterScale));
      drawScene(reducedMotion.matches ? 4 : (performance.now() - startedAt) / 1000);
    }

    function applyMotionPreference() {
      cancelAnimationFrame(frame);
      if (reducedMotion.matches) drawScene(4);
      else frame = requestAnimationFrame(animate);
    }

    resize();
    applyMotionPreference();
    window.addEventListener("resize", resize);
    reducedMotion.addEventListener("change", applyMotionPreference);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      reducedMotion.removeEventListener("change", applyMotionPreference);
    };
  }, [isActive]);

  return (
    <div className={`aurora${isActive ? " aurora--active" : ""}`} aria-hidden="true">
      <canvas className="aurora__canvas" ref={canvasRef} />
    </div>
  );
}
