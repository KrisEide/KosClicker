import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import cabinImage from "../../assets/Cabin-summer.png";
import winterCabinImage from "../../assets/Cabin-vinter.png";
import pointerIcon from "../../assets/pointer.png";
import waffleIcon from "../../assets/icons/vaffel.png";
import { ChimneySmoke } from "./ChimneySmoke";
import "./CabinArea.css";

type FloatingKos = {
  id: number;
  x: number;
  y: number;
  amount: number;
};

type CabinAreaProps = {
  loadWinterImage: boolean;
  winterImageOpacity: number;
  showChimneySmoke: boolean;
  kosPerClick: number;
  onCabinClick: () => void;
  autoClickers: {
    id: number;
    xPercent: number;
    yPercent: number;
    visualDurationMs: number;
  }[];
  activeWaffle: {
    id: number;
    xPercent: number;
    yPercent: number;
  } | null;
  onWaffleClick: () => void;
  isWaffleBonusActive: boolean;
  isWaffleHelperFrenzyActive: boolean;
  children?: ReactNode;
};

const bonusHearts = [
  { left: "11%", top: "34%", size: "7%", tilt: "-13deg", delay: "-4s", duration: "14s" },
  { left: "6%", top: "51%", size: "5%", tilt: "14deg", delay: "-10s", duration: "16s" },
  { left: "13%", top: "73%", size: "6%", tilt: "-21deg", delay: "-1s", duration: "15s" },
  { left: "87%", top: "29%", size: "8%", tilt: "12deg", delay: "-1s", duration: "15s" },
  { left: "94%", top: "46%", size: "5.5%", tilt: "-10deg", delay: "-9s", duration: "14s" },
  { left: "92%", top: "68%", size: "6%", tilt: "21deg", delay: "-7s", duration: "17s" },
];

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function CabinArea({
  loadWinterImage,
  winterImageOpacity,
  showChimneySmoke,
  kosPerClick,
  onCabinClick,
  autoClickers,
  activeWaffle,
  onWaffleClick,
  isWaffleBonusActive,
  isWaffleHelperFrenzyActive,
  children,
}: CabinAreaProps) {
  const [floatingKos, setFloatingKos] = useState<FloatingKos[]>([]);
  const cabinButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function handleSpace(event: KeyboardEvent) {
      const isSpace = event.code === "Space" || event.key === " ";
      if (!isSpace || event.isComposing || event.ctrlKey || event.altKey || event.metaKey) return;

      event.preventDefault();
      if (event.type === "keydown" && !event.repeat) {
        cabinButtonRef.current?.click();
      }
    }

    window.addEventListener("keydown", handleSpace, true);
    window.addEventListener("keyup", handleSpace, true);
    return () => {
      window.removeEventListener("keydown", handleSpace, true);
      window.removeEventListener("keyup", handleSpace, true);
    };
  }, []);

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    onCabinClick();

    // Keyboard clicks have no pointer position, so start at the cabin's center.
    let clickX = 50;
    let clickY = 50;
    if (event.detail > 0) {
      const rect = event.currentTarget.getBoundingClientRect();
      clickX = ((event.clientX - rect.left) / rect.width) * 100;
      clickY = ((event.clientY - rect.top) / rect.height) * 100;
    }

    const randomX = (Math.random() - 0.5) * 18;
    const randomY = (Math.random() - 0.5) * 14;

    const newFloatingKos: FloatingKos = {
      id: Date.now() + Math.random(),
      x: clamp(clickX + randomX, 12, 88),
      y: clamp(clickY + randomY, 12, 82),
      amount: kosPerClick,
    };

    setFloatingKos((current) => [...current.slice(-20), newFloatingKos]);

    setTimeout(() => {
      setFloatingKos((current) =>
        current.filter((item) => item.id !== newFloatingKos.id),
      );
    }, 850);
  }

  return (
    <section className="cabin-area">
      <div className={`cabin-click-zone${isWaffleBonusActive ? " cabin-click-zone--waffle-bonus" : ""}`}>
        <div
          className="cabin-art"
          style={{ "--winter-cabin-opacity": winterImageOpacity } as CSSProperties}
        >
          <img
            src={cabinImage}
            alt="Cozy cabin"
            className="cabin-image cabin-image--summer"
          />
          {loadWinterImage && (
            <img
              src={winterCabinImage}
              alt=""
              className="cabin-image cabin-image--winter"
            />
          )}
        </div>
        {showChimneySmoke && <ChimneySmoke />}
        <div className="waffle-bonus" aria-hidden="true">
          {bonusHearts.map(({ left, top, size, tilt, delay, duration }) => (
            <span
              key={left}
              className="waffle-bonus__heart"
              style={{
                left,
                top,
                "--waffle-size": size,
                "--waffle-tilt": tilt,
                animationDelay: delay,
                animationDuration: duration,
              } as CSSProperties}
            />
          ))}
        </div>
        {children}

        <button
          ref={cabinButtonRef}
          className="cabin-hotspot"
          onClick={handleClick}
          aria-label={isWaffleBonusActive ? "Trykk på hytta. Vaffelbonus aktiv." : "Trykk på hytta"}
        >
          {floatingKos.map((item) => (
            <span
              key={item.id}
              className="floating-kos"
              style={{
                left: `${item.x}%`,
                top: `${item.y}%`,
              }}
            >
              +{item.amount}
            </span>
          ))}

          {autoClickers.map((clicker) => (
            <span
              key={clicker.id}
              className={`auto-clicker ${
                isWaffleHelperFrenzyActive ? "auto-clicker--waffle" : ""
              }`}
              style={{
                left: `${clicker.xPercent}%`,
                top: `${clicker.yPercent}%`,
                animationDuration: `${clicker.visualDurationMs}ms`,
              }}
              aria-hidden="true"
            >
              <img src={pointerIcon} alt="" className="auto-clicker__image" />
            </span>
          ))}

          <span className="hotspot-label" aria-hidden="true">
            <strong>Trykk på hytta</strong>
            <span>+{kosPerClick} Kos</span>
          </span>
        </button>
        {activeWaffle && (
          <button
            className="waffle-popup"
            type="button"
            onClick={onWaffleClick}
            style={{
              left: `${activeWaffle.xPercent}%`,
              top: `${activeWaffle.yPercent}%`,
            }}
            aria-label="Trykk på vaffelen"
          >
            <img
              className="waffle-popup__icon"
              src={waffleIcon}
              alt=""
              aria-hidden="true"
            />
          </button>
        )}
      </div>
    </section>
  );
}
