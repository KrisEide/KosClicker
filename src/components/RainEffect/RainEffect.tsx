import "./RainEffect.css";

type RainEffectProps = {
  isActive: boolean;
};

export function RainEffect({ isActive }: RainEffectProps) {
  return (
    <div
      className={`rain-effect${isActive ? " rain-effect--active" : ""}`}
      aria-hidden="true"
    />
  );
}
