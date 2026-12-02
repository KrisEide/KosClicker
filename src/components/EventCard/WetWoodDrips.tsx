import type { CSSProperties } from "react";
import "./WetWoodDrips.css";

const drops = [
  { left: 5, size: 6, distance: 34, duration: 1310, delay: -350 },
  { left: 13, size: 7, distance: 45, duration: 1630, delay: -910 },
  { left: 24, size: 5, distance: 32, duration: 1280, delay: -420 },
  { left: 35, size: 8, distance: 48, duration: 1710, delay: -1300 },
  { left: 44, size: 6, distance: 39, duration: 1480, delay: -120 },
  { left: 53, size: 7, distance: 43, duration: 1570, delay: -770 },
  { left: 63, size: 6, distance: 36, duration: 1380, delay: -530 },
  { left: 74, size: 8, distance: 50, duration: 1770, delay: -1030 },
  { left: 84, size: 5, distance: 33, duration: 1300, delay: -180 },
  { left: 94, size: 6, distance: 42, duration: 1540, delay: -720 },
];

const surfaceDrops = [
  { left: 7, size: 5, duration: 2600, delay: -1040 },
  { left: 17, size: 7, duration: 2170, delay: -1600 },
  { left: 29, size: 4, duration: 2400, delay: -500 },
  { left: 41, size: 6, duration: 2020, delay: -1390 },
  { left: 53, size: 5, duration: 2720, delay: -830 },
  { left: 65, size: 7, duration: 2260, delay: -1820 },
  { left: 75, size: 5, duration: 2620, delay: -400 },
  { left: 86, size: 6, duration: 2110, delay: -1070 },
  { left: 95, size: 4, duration: 2490, delay: -1920 },
];

export function WetWoodDrips() {
  return (
    <>
      <div className="wet-wood-drips__surface" aria-hidden="true">
        {surfaceDrops.map(({ left, size, duration, delay }) => (
          <span
            key={left}
            className="wet-wood-drips__runoff"
            style={{
              left: `${left}%`,
              width: `${size}px`,
              animationDuration: `${duration}ms`,
              animationDelay: `${delay}ms`,
            }}
          />
        ))}
      </div>
      <div className="wet-wood-drips" aria-hidden="true">
        {drops.map(({ left, size, distance, duration, delay }) => (
          <span
            key={left}
            className="wet-wood-drips__drop"
            style={
              {
                left: `${left}%`,
                width: `${size}px`,
                "--drip-distance": `${distance}px`,
                animationDuration: `${duration}ms`,
                animationDelay: `${delay}ms`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </>
  );
}
