import "./CabinFlies.css";

const DEPARTURE_SECONDS = 3;
const cabinFlyLocations = ["door", "sill", "left-window", "eaves"];
const screenFlyLocations = [
  "upper-left",
  "upper-right",
  "middle",
  "lower-left",
  "lower-right",
];

type CabinFliesProps = {
  area?: "cabin" | "screen";
  timeRemaining: number;
};

export function CabinFlies({ area = "cabin", timeRemaining }: CabinFliesProps) {
  const isScreenArea = area === "screen";
  const flyLocations = isScreenArea ? screenFlyLocations : cabinFlyLocations;
  const isLeaving = timeRemaining <= DEPARTURE_SECONDS;

  return (
    <div
      className={`cabin-flies${isScreenArea ? " cabin-flies--screen" : ""}${
        isLeaving ? " cabin-flies--leaving" : ""
      }`}
      aria-hidden="true"
    >
      {flyLocations.map((location) => (
        <span key={location} className={`cabin-fly cabin-fly--${location}`}>
          <span className="cabin-fly__body" />
        </span>
      ))}
    </div>
  );
}
