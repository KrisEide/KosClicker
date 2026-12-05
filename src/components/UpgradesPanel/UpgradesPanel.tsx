import { useCallback, useEffect, useRef, useState } from "react";
import type { PermanentUpgrade, Upgrade } from "../../types/game";
import { formatKos } from "../../utils/formatKos";

import "./UpgradesPanel.css";

const PERMANENT_UPGRADE_SUMMARIES: Record<string, string> = {
  storeWindows: "Dobler regnbonusen",
  waffleIron: "Låser opp Vaffel",
  screeningHedge: "Sjeldnere nabo",
  windowCandles: "Gjør Stearinlys om til Vinduslys",
  largeFireplace: "Gjør Peis om til Stor peis",
  cocoa: "Låser opp Kakao",
  marshmallows: "Bedre Kakao-klikk",
  binoculars: "Bedre elgbonus",
  deckOfCards: "Låser opp Brettspill",
  grillSausages: "Dobler Kos fra Bålkos",
};

type UpgradesPanelProps = {
  upgrades: Upgrade[];
  kos: number;
  onBuyUpgrade: (upgradeId: string) => void;
  showPermanentUpgrades: boolean;
  permanentUpgrades: PermanentUpgrade[];
  onBuyPermanentUpgrade: (upgradeId: string) => void;
};

type UpgradeDetailsProps = {
  name: string;
  effectText: string;
  detailText?: string;
  flavorText?: string;
};

function UpgradeDetails({
  name,
  effectText,
  detailText,
  flavorText,
}: UpgradeDetailsProps) {
  return (
    <details className="upgrade-details">
      <summary aria-label={`Vis effekt for ${name}`}>
        <span aria-hidden="true">i</span>
      </summary>
      <div className="upgrade-details__body">
        <p>{effectText}</p>
        {detailText && <p>{detailText}</p>}
        {flavorText && <p className="upgrade-details__flavor">“{flavorText}”</p>}
      </div>
    </details>
  );
}

function UpgradeTooltip({ upgrade, detached = false }: { upgrade: Upgrade; detached?: boolean }) {
  return (
    <span className={detached ? "upgrade-tooltip upgrade-tooltip--detached" : "upgrade-tooltip"}>
      <span className="upgrade-tooltip__label">Ved kjøp</span>
      <span className="upgrade-tooltip__effect">{upgrade.effectText}</span>
      {upgrade.tooltipDetailText && (
        <span className="upgrade-tooltip__detail">{upgrade.tooltipDetailText}</span>
      )}
      {upgrade.flavorText && (
        <span className="upgrade-tooltip__flavor">{upgrade.flavorText}</span>
      )}
    </span>
  );
}

function NewUpgradeBadge() {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(false), 60_000);
    return () => clearTimeout(timer);
  }, []);

  return isVisible ? <span className="permanent-new-badge">Ny</span> : null;
}

export function UpgradesPanel({
  upgrades,
  kos,
  onBuyUpgrade,
  showPermanentUpgrades,
  permanentUpgrades,
  onBuyPermanentUpgrade,
}: UpgradesPanelProps) {
  const permanentListRef = useRef<HTMLDivElement | null>(null);
  const hasScrollableUpgrades = upgrades.length >= 6;
  const [hoveredUpgradeId, setHoveredUpgradeId] = useState<string | null>(null);
  const [hoveredPermanentUpgradeId, setHoveredPermanentUpgradeId] =
    useState<string | null>(null);
  const [permanentScrollHints, setPermanentScrollHints] = useState({
    top: false,
    bottom: false,
  });

  const availablePermanentUpgrades = permanentUpgrades.filter(
    (upgrade) => !upgrade.isOwned,
  );
  const hoveredPermanentUpgrade = availablePermanentUpgrades.find(
    (upgrade) => upgrade.id === hoveredPermanentUpgradeId,
  );
  const hoveredUpgrade = upgrades.find((upgrade) => upgrade.id === hoveredUpgradeId);

  const updatePermanentScrollHints = useCallback(() => {
    const list = permanentListRef.current;

    if (!list) {
      return;
    }

    const nextHints = {
      top: list.scrollTop > 2,
      bottom: list.scrollTop + list.clientHeight < list.scrollHeight - 2,
    };

    setPermanentScrollHints((currentHints) =>
      currentHints.top === nextHints.top &&
      currentHints.bottom === nextHints.bottom
        ? currentHints
        : nextHints,
    );
  }, []);

  const setPermanentListNode = useCallback(
    (node: HTMLDivElement | null) => {
      permanentListRef.current = node;

      if (!node) {
        return;
      }

      if (availablePermanentUpgrades.length > 0) {
        requestAnimationFrame(updatePermanentScrollHints);
      }
    },
    [availablePermanentUpgrades.length, updatePermanentScrollHints],
  );

  return (
    <aside className="upgrades-panel">
      <section className="menu-section">
        <h2 className="menu-title" id="upgrades-title">Oppgraderinger</h2>

        <div
          className={hasScrollableUpgrades ? "upgrade-list upgrade-list--scrollable" : "upgrade-list"}
          tabIndex={hasScrollableUpgrades ? 0 : undefined}
          role={hasScrollableUpgrades ? "region" : undefined}
          aria-labelledby={hasScrollableUpgrades ? "upgrades-title" : undefined}
        >
          {upgrades.map((upgrade) => {
            const isMaxLevel =
              upgrade.maxLevel !== undefined &&
              upgrade.level >= upgrade.maxLevel;

            const canAfford = kos >= upgrade.nextCost;
            const isDisabled = isMaxLevel || !canAfford;
            const hasEvolved = upgrade.name === upgrade.evolution?.name;
            const shouldFadeIn = upgrade.unlockStage !== "start" || hasEvolved;

            return (
              <div
                className={shouldFadeIn ? "shop-entry shop-entry--revealing" : "shop-entry"}
                key={hasEvolved ? `${upgrade.id}-evolved` : upgrade.id}
                onPointerEnter={hasScrollableUpgrades ? () => setHoveredUpgradeId(upgrade.id) : undefined}
                onPointerLeave={hasScrollableUpgrades ? () => setHoveredUpgradeId(null) : undefined}
                onFocus={hasScrollableUpgrades ? () => setHoveredUpgradeId(upgrade.id) : undefined}
                onBlur={hasScrollableUpgrades ? () => setHoveredUpgradeId(null) : undefined}
              >
                <button
                  className="upgrade-row"
                  type="button"
                  title={upgrade.effectText}
                  disabled={isDisabled}
                  onClick={() => onBuyUpgrade(upgrade.id)}
                >
                  <span className="upgrade-icon">
                    {upgrade.iconSrc ? (
                      <img
                        className="upgrade-icon__image"
                        data-icon={
                          upgrade.evolution?.iconSrc === upgrade.iconSrc
                            ? upgrade.evolution.permanentUpgradeId
                            : upgrade.id
                        }
                        src={upgrade.iconSrc}
                        alt=""
                        aria-hidden="true"
                      />
                    ) : (
                      upgrade.icon
                    )}
                  </span>

                  <span className="upgrade-info">
                    <span className="upgrade-name">{upgrade.name}</span>
                    <span className="upgrade-cost">
                      {isMaxLevel
                        ? "Maks nivå"
                        : `${formatKos(upgrade.nextCost)} Kos`}
                    </span>
                  </span>

                  <span className="upgrade-level">Lv. {upgrade.level}</span>
                  {!hasScrollableUpgrades && <UpgradeTooltip upgrade={upgrade} />}
                </button>
                <UpgradeDetails
                  name={upgrade.name}
                  effectText={upgrade.effectText}
                  detailText={upgrade.tooltipDetailText}
                  flavorText={upgrade.flavorText}
                />
              </div>
            );
          })}
        </div>
        {hasScrollableUpgrades && hoveredUpgrade && (
          <UpgradeTooltip upgrade={hoveredUpgrade} detached />
        )}
      </section>

      {showPermanentUpgrades && (
        <section className="menu-section menu-section--permanent">
          <header className="permanent-heading">
            <h2 className="menu-title permanent-title">Hytteforbedringer</h2>
            <p>Permanente forbedringer av hytta</p>
          </header>

          <div
            className={`permanent-list-shell ${
              permanentScrollHints.top
                ? "permanent-list-shell--more-above"
                : ""
            } ${
              permanentScrollHints.bottom
                ? "permanent-list-shell--more-below"
                : ""
            }`}
          >
            <div
              ref={setPermanentListNode}
              className="permanent-list"
              onScroll={updatePermanentScrollHints}
            >
              {availablePermanentUpgrades.map((upgrade) => {
                const canAfford = kos >= upgrade.cost;

                return (
                  <div className="shop-entry shop-entry--revealing" key={upgrade.id}>
                    <button
                      className="permanent-card"
                      type="button"
                      onClick={() => onBuyPermanentUpgrade(upgrade.id)}
                      onPointerEnter={() => setHoveredPermanentUpgradeId(upgrade.id)}
                      onPointerLeave={() => setHoveredPermanentUpgradeId(null)}
                      onFocus={() => setHoveredPermanentUpgradeId(upgrade.id)}
                      onBlur={() => setHoveredPermanentUpgradeId(null)}
                      disabled={!canAfford}
                      aria-label={`${upgrade.name}. ${upgrade.effectText} ${formatKos(
                        upgrade.cost,
                      )} Kos`}
                    >
                      <span className="permanent-icon">
                        {upgrade.iconSrc ? (
                          <img
                            className="permanent-icon__image"
                            data-icon={upgrade.id}
                            src={upgrade.iconSrc}
                            alt=""
                            aria-hidden="true"
                          />
                        ) : (
                          upgrade.icon
                        )}
                      </span>

                      <span className="permanent-info">
                        <span className="permanent-name-line">
                          <span className="permanent-name">{upgrade.name}</span>
                          <NewUpgradeBadge />
                        </span>
                        <span className="permanent-description">
                          {PERMANENT_UPGRADE_SUMMARIES[upgrade.id] ??
                            upgrade.effectText}
                        </span>
                      </span>

                      <span
                        className={`permanent-cost ${
                          canAfford ? "" : "permanent-cost--locked"
                        }`}
                      >
                        {!canAfford && (
                          <span
                            className="permanent-cost__lock"
                            aria-hidden="true"
                          >
                            🔒
                          </span>
                        )}
                        {formatKos(upgrade.cost)} Kos
                      </span>
                    </button>
                    <UpgradeDetails
                      name={upgrade.name}
                      effectText={upgrade.effectText}
                      flavorText={upgrade.flavorText}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {hoveredPermanentUpgrade && (
            <span className="permanent-tooltip permanent-tooltip--detached">
              <span className="permanent-tooltip__label">Full effekt</span>
              <span className="permanent-tooltip__effect">
                {hoveredPermanentUpgrade.effectText}
              </span>
              {hoveredPermanentUpgrade.flavorText && (
                <span className="permanent-tooltip__flavor">
                  “{hoveredPermanentUpgrade.flavorText}”
                </span>
              )}
            </span>
          )}
        </section>
      )}
    </aside>
  );
}
