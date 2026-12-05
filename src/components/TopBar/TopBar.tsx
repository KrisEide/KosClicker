import type { CSSProperties } from "react";
import { GAME_BALANCE } from "../../data/gameBalance";
import type { EventId } from "../../game/eventDirector";
import { formatKos } from "../../utils/formatKos";
import breakfastIcon from "../../act2/frokostTallerken.png";
import gameLogo from "../../act2/Velksomsskilt2.png";
import "./TopBar.css";

const debugEventIds = Object.keys(GAME_BALANCE.events) as EventId[];
const rewardFormatter = new Intl.NumberFormat("nb-NO");

type TopBarProps = {
  kos: number;
  kosPerSecond: number;
  breakfastReward: number | null;
  rainEventTitle: string;
  showDebugControls: boolean;
  onDebugTitleClick: () => void;
  onDebugAddKos: () => void;
  onDebugAutoClickBurst: () => void;
  onDebugSpawnWaffle: () => void;
  isDebugEventActive: boolean;
  onDebugStartEvent: (eventId: EventId) => void;
  onDebugStopEvent: () => void;
  kosPerSecondStatus: "normal" | "positive" | "negative";
  kosPerSecondStatusIcon?: string;
  kosPerSecondStatusIconSrc?: string;
};
export function TopBar({
  kos,
  kosPerSecond,
  breakfastReward,
  rainEventTitle,
  showDebugControls,
  onDebugTitleClick,
  kosPerSecondStatus,
  kosPerSecondStatusIcon,
  kosPerSecondStatusIconSrc,
  onDebugAddKos,
  onDebugAutoClickBurst,
  onDebugSpawnWaffle,
  isDebugEventActive,
  onDebugStartEvent,
  onDebugStopEvent,
}: TopBarProps) {
  return (
    <header className="top-bar">
      <h1 className="title-block">
        <img
          className="game-logo"
          src={gameLogo}
          alt="Kos Clicker"
          width={1916}
          height={821}
          draggable={false}
          onClick={onDebugTitleClick}
        />
      </h1>
      {showDebugControls && (
        <div className="debug-buttons">
          <button
            className="debug-kos-button"
            type="button"
            onClick={onDebugAddKos}
          >
            +1000 Kos
          </button>

          <button
            className="debug-kos-button"
            type="button"
            onClick={onDebugAutoClickBurst}
          >
            10 museklikk
          </button>

          <button
            className="debug-kos-button"
            type="button"
            onClick={onDebugSpawnWaffle}
          >
            Spawn vaffel
          </button>

          <select
            className="debug-event-select"
            aria-label="Start hendelse"
            value=""
            onChange={(event) => {
              const eventId = event.currentTarget.value as EventId;
              onDebugStartEvent(eventId);
            }}
          >
            <option value="" disabled>Start hendelse …</option>
            {debugEventIds.map((eventId) => (
              <option key={eventId} value={eventId}>
                {eventId === "rain" ? rainEventTitle : GAME_BALANCE.events[eventId].title}
              </option>
            ))}
          </select>

          {isDebugEventActive && (
            <button
              className="debug-kos-button debug-stop-event"
              type="button"
              onClick={onDebugStopEvent}
            >
              Stopp hendelse
            </button>
          )}
        </div>
      )}

      <div className="top-bar__stats">
        <div className="top-bar__sign top-bar__kos">
          <p>
            Kos:{" "}
            <span className="kos-value">{formatKos(kos)}</span>
          </p>
        </div>

        <div className="top-bar__sign">
          <p className={`kos-per-second kos-per-second--${kosPerSecondStatus}`}>
            Kos/sek:{" "}
            <span className="kos-per-second__value">{kosPerSecond.toFixed(1)}</span>
            {(kosPerSecondStatusIconSrc || kosPerSecondStatusIcon) && (
              <span className="kos-per-second__event-icon" aria-hidden="true">
                {kosPerSecondStatusIconSrc ? (
                  <img
                    className="kos-per-second__event-icon-image"
                    src={kosPerSecondStatusIconSrc}
                    alt=""
                  />
                ) : (
                  kosPerSecondStatusIcon
                )}
              </span>
            )}
          </p>
        </div>
        <div className="top-bar__breakfast-reward" role="status">
          {breakfastReward !== null && (
            <div
              className="breakfast-reward"
              style={
                {
                  "--breakfast-reward-hold": `${GAME_BALANCE.upgrades.breakfast.rewardDisplayDurationMs}ms`,
                  "--breakfast-reward-fade-out": `${GAME_BALANCE.upgrades.breakfast.rewardFadeOutDurationMs}ms`,
                } as CSSProperties
              }
            >
              <img className="breakfast-reward__icon" src={breakfastIcon} alt="" />
              <div className="breakfast-reward__text">
                <strong>+{rewardFormatter.format(breakfastReward)} Kos</strong>
                <span>Hyttefrokost</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
