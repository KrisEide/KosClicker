import type { PermanentUpgrade } from "../../types/game";
import "./CabinTraits.css";

const MAX_VISIBLE_TRAITS = 12;

type CabinTraitsProps = {
  permanentUpgrades: PermanentUpgrade[];
};

export function CabinTraits({ permanentUpgrades }: CabinTraitsProps) {
  const ownedTraits = permanentUpgrades
    .filter((upgrade) => upgrade.isOwned)
    .slice(0, MAX_VISIBLE_TRAITS);

  if (ownedTraits.length === 0) {
    return null;
  }

  return (
    <section className="cabin-traits" aria-label="Hyttas særpreg">
      <h2>Hyttens særpreg</h2>

      <div className="cabin-traits__list">
        {ownedTraits.map((upgrade) => (
          <div
            key={upgrade.id}
            className="cabin-traits__item"
            title={`${upgrade.traitLabel ?? upgrade.name}: ${upgrade.effectText}`}
            aria-label={`${upgrade.traitLabel ?? upgrade.name}. ${upgrade.effectText}`}
          >
            <span className="cabin-traits__icon">
              {upgrade.iconSrc ? (
                <img
                  data-icon={upgrade.id}
                  src={upgrade.iconSrc}
                  alt=""
                  aria-hidden="true"
                />
              ) : (
                upgrade.icon
              )}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
