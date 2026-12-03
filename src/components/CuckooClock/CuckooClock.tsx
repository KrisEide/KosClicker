import { useEffect, useRef, type RefObject } from "react";
import "./CuckooClock.css";

export type DayNightPhaseTiming = {
  timeOfDay: "day" | "night";
  startedAtMs: number;
  lengthMs: number;
};

type CuckooClockProps = {
  phaseTiming: RefObject<DayNightPhaseTiming | null>;
  timeOfDay: DayNightPhaseTiming["timeOfDay"];
  isWinter: boolean;
};

const HALF_TURN = 180;

export function CuckooClock({
  phaseTiming,
  timeOfDay,
  isWinter,
}: CuckooClockProps) {
  const handRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const hand = handRef.current;
    if (!hand) return;

    let frame = 0;

    const draw = (now: number) => {
      const phase = phaseTiming.current;
      if (phase) {
        const progress = Math.min(1, Math.max(0, (now - phase.startedAtMs) / phase.lengthMs));
        const phaseStartAngle = phase.timeOfDay === "day" ? 0 : HALF_TURN;
        hand.style.transform = `rotate(${phaseStartAngle + HALF_TURN * progress}deg)`;
      }
      frame = requestAnimationFrame(draw);
    };

    draw(performance.now());
    return () => cancelAnimationFrame(frame);
  }, [phaseTiming]);

  return (
    <div
      className={isWinter ? "cuckoo-clock cuckoo-clock--winter" : "cuckoo-clock"}
      role="img"
      aria-label={`Gjøkur. ${timeOfDay === "day" ? "Dag." : "Natt."}`}
    >
      <span className="cuckoo-clock__symbol cuckoo-clock__symbol--moon" aria-hidden="true" />
      <span className="cuckoo-clock__symbol cuckoo-clock__symbol--sun" aria-hidden="true" />
      <span className="cuckoo-clock__hand" ref={handRef} aria-hidden="true" />
    </div>
  );
}
