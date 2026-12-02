import "./SnowstormEffect.css";

type SnowstormEffectProps = {
  isActive: boolean;
};

export function SnowstormEffect({ isActive }: SnowstormEffectProps) {
  return (
    <div
      className={`snowstorm-effect${isActive ? " snowstorm-effect--active" : ""}`}
      aria-hidden="true"
    />
  );
}
