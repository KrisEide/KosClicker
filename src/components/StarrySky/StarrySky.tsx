import type { CSSProperties } from "react";
import "./StarrySky.css";

const stars = Array.from({ length: 84 }, (_, index) => {
  const isBright = index % 12 === 0;
  // Mix each axis independently so the stars stay in place between renders.
  const x = (index * 61.8034 + 7) % 100;
  const y = (index * 37.421 + (index % 7) * 9.13 + 6) % 100;
  const diameter = isBright ? 3 : 1 + (index % 5) * 0.35;

  return (
    <span
      key={index}
      className={`starry-sky__star${isBright ? " starry-sky__star--bright" : ""}`}
      style={{
        left: `${x}%`,
        top: `${y}%`,
        "--star-size": `${diameter}px`,
        "--star-delay": `-${(index % 11) * 0.58}s`,
        "--star-period": `${3.8 + (index % 7) * 0.66}s`,
      } as CSSProperties}
    />
  );
});

export function StarrySky({ isActive }: { isActive: boolean }) {
  return (
    <div
      className={`starry-sky${isActive ? " starry-sky--active" : ""}`}
      aria-hidden="true"
    >
      {stars}
    </div>
  );
}
