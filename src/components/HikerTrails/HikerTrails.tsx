import "./HikerTrails.css";

const STEP_INTERVAL_MS = 600;
const STEPS_PER_HIKER = 50;
const FOLLOWING_HIKER_DELAY_MS = 3 * STEP_INTERVAL_MS;
const TRAIL_HOLD_MS = 700;

// Coordinates follow the foreground of the cabin image from left to right.
const foregroundRoute = [
  { x: 6, y: 81, angle: 106 },
  { x: 13, y: 83, angle: 104 },
  { x: 20, y: 85, angle: 102 },
  { x: 27, y: 87, angle: 100 },
  { x: 34, y: 89, angle: 93 },
  { x: 41, y: 90, angle: 90 },
  { x: 49, y: 90, angle: 86 },
  { x: 56, y: 89, angle: 82 },
  { x: 63, y: 88, angle: 80 },
  { x: 70, y: 87, angle: 83 },
  { x: 78, y: 86, angle: 82 },
  { x: 86, y: 84, angle: 78 },
  { x: 94, y: 82, angle: 76 },
];

const routeSteps = Array.from({ length: STEPS_PER_HIKER }, (_, index) => {
  const routePosition =
    (index * (foregroundRoute.length - 1)) / (STEPS_PER_HIKER - 1);
  const fromIndex = Math.floor(routePosition);
  const from = foregroundRoute[fromIndex];
  const to = foregroundRoute[Math.ceil(routePosition)];
  const progress = routePosition - fromIndex;
  const isLeftFoot = index % 2 === 0;
  const footSide = isLeftFoot ? -1 : 1;

  return {
    x: from.x + (to.x - from.x) * progress,
    y: from.y + (to.y - from.y) * progress + footSide * 1.5,
    angle: from.angle + (to.angle - from.angle) * progress + footSide * 11,
    foot: isLeftFoot ? "left" : "right",
    delayMs: index * STEP_INTERVAL_MS,
  };
});

const hikers = [
  { id: "leading", xOffset: 0, yOffset: 0, startDelayMs: 0 },
  {
    id: "following",
    xOffset: -1.5,
    yOffset: 5,
    startDelayMs: FOLLOWING_HIKER_DELAY_MS,
  },
];

const TRAIL_FADE_DELAY_MS =
  FOLLOWING_HIKER_DELAY_MS +
  (STEPS_PER_HIKER - 1) * STEP_INTERVAL_MS +
  TRAIL_HOLD_MS;

export function HikerTrails() {
  return (
    <div
      className="hiker-trails"
      aria-hidden="true"
      style={{ animationDelay: `${TRAIL_FADE_DELAY_MS}ms` }}
    >
      {hikers.map((hiker) => (
        <span key={hiker.id} className={`hiker-trail hiker-trail--${hiker.id}`}>
          {routeSteps.map(({ x, y, angle, foot, delayMs }) => (
            <span
              key={delayMs}
              className={`hiker-footprint hiker-footprint--${foot}`}
              style={{
                left: `${x + hiker.xOffset}%`,
                top: `${y + hiker.yOffset}%`,
                rotate: `${angle}deg`,
                animationDelay: `${hiker.startDelayMs + delayMs}ms`,
              }}
            />
          ))}
        </span>
      ))}
    </div>
  );
}
