import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type CSSProperties,
  type SetStateAction,
} from "react";
import { Aurora } from "./components/Aurora/Aurora";
import { CabinArea } from "./components/CabinArea/CabinArea";
import { CabinFlies } from "./components/CabinFlies/CabinFlies";
import { CabinTraits } from "./components/CabinTraits/CabinTraits";
import { CuckooClock, type DayNightPhaseTiming } from "./components/CuckooClock/CuckooClock";
import { EventCard } from "./components/EventCard/EventCard";
import { WetWoodDrips } from "./components/EventCard/WetWoodDrips";
import { HikerTrails } from "./components/HikerTrails/HikerTrails";
import { MooseEventVisitor } from "./components/MooseEventVisitor/MooseEventVisitor";
import {
  NeighborSpeech,
  NeighborSpeechBubble,
} from "./components/NeighborSpeech/NeighborSpeech";
import { RainEffect } from "./components/RainEffect/RainEffect";
import { SnowEffect } from "./components/SnowEffect/SnowEffect";
import { SnowstormEffect } from "./components/SnowEffect/SnowstormEffect";
import { StarrySky } from "./components/StarrySky/StarrySky";
import { TopBar } from "./components/TopBar/TopBar";
import { UpgradesPanel } from "./components/UpgradesPanel/UpgradesPanel";
import { startingUpgrades } from "./data/upgrades";
import { GAME_BALANCE } from "./data/gameBalance";
import { permanentUpgrades as startingPermanentUpgrades } from "./data/permanentUpgrades";
import { canStartEventInSeason, getRandomEventId, type EventId } from "./game/eventDirector";
import type { GameEvent } from "./types/game";
import bookcaseIcon from "./act2/bokhylle.png";
import "./App.css";

type IntroEventStep =
  | "waitingForFirstNight"
  | "waitingForDayAfterFirstNight"
  | "waitingForFirstRain"
  | "rainActive"
  | "quietAfterRain"
  | "waitingForNeighbor"
  | "neighborActive"
  | "quietAfterNeighbor"
  | "waitingForMooseNight"
  | "mooseActive"
  | "quietAfterMoose"
  | "done";

type TimeOfDay = "day" | "night";

type AutoClicker = {
  id: number;
  xPercent: number;
  yPercent: number;
  visualDurationMs: number;
};

type AutoClickSequenceOptions = {
  shouldClick?: () => boolean;
  staggerMs?: number;
  visualDurationMs?: number;
};

type ActiveWaffle = {
  id: number;
  xPercent: number;
  yPercent: number;
};

type KosState = {
  current: number;
  highestReached: number;
};

type DebugEvent = {
  id: EventId;
  runNumber: number;
  durationSeconds: number;
  timeRemaining: number;
  neighborVisitNumber: number;
};

const WARM_CABIN_FIREPLACE_LEVEL = GAME_BALANCE.warmCabinFireplaceLevel;
const NIGHT_BONUS = GAME_BALANCE.nightBonus;
const WINTER_CABIN_FADE_SECONDS = 6;
const WINTER_SNOWFALL_EVENT: GameEvent = {
  ...GAME_BALANCE.events.rain,
  title: "Det snør, det snør, tiddeli bom",
  icon: GAME_BALANCE.events.firstSnow.icon,
  theme: GAME_BALANCE.events.firstSnow.theme,
};

function getNextUpgradeCost(upgradeId: string, nextLevel: number) {
  if (upgradeId === "fireplace") {
    return GAME_BALANCE.upgrades.fireplace.levelCosts[nextLevel] ?? null;
  }

  if (upgradeId === "coffee") {
    return GAME_BALANCE.upgrades.coffee.levelCosts[nextLevel] ?? null;
  }

  if (upgradeId === "candle") {
    return GAME_BALANCE.upgrades.candle.levelCosts[nextLevel] ?? null;
  }

  if (upgradeId === "cabinHelper") {
    return GAME_BALANCE.upgrades.cabinHelper.levelCosts[nextLevel] ?? null;
  }

  if (upgradeId === "waffle") {
    return GAME_BALANCE.upgrades.waffle.levelCosts[nextLevel] ?? null;
  }

  if (upgradeId === "boardGames") {
    return GAME_BALANCE.upgrades.boardGames.levelCosts[nextLevel] ?? null;
  }

  if (upgradeId === "bookcase") {
    return GAME_BALANCE.upgrades.bookcase.levelCosts[nextLevel] ?? null;
  }

  if (upgradeId === "breakfast") {
    return GAME_BALANCE.upgrades.breakfast.levelCosts[nextLevel] ?? null;
  }

  if (upgradeId === "campfire") {
    return GAME_BALANCE.upgrades.campfire.levelCosts[nextLevel] ?? null;
  }

  return null;
}

function getRandomPercent(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function getEventKosPerSecondMultiplier(eventConfig: GameEvent | null): number {
  return eventConfig?.effects.kosPerSecondMultiplier ?? 1;
}

const DEBUG_MODE_STORAGE_KEY = "cabin-idle-debug-mode";

function getInitialDebugMode(): boolean {
  const debugParameter = new URLSearchParams(window.location.search).get(
    "debug",
  );

  if (debugParameter === "1" || debugParameter === "0") {
    return debugParameter === "1";
  }

  return window.localStorage.getItem(DEBUG_MODE_STORAGE_KEY) === "1";
}

function App() {
  const [isDebugMode, setIsDebugMode] = useState(getInitialDebugMode);
  const isDebugKeyHeld = useRef(false);
  const toggleDebugMode = useCallback(() => setIsDebugMode((enabled) => !enabled), []);

  useEffect(() => {
    if (isDebugMode) window.localStorage.setItem(DEBUG_MODE_STORAGE_KEY, "1");
    else window.localStorage.removeItem(DEBUG_MODE_STORAGE_KEY);
  }, [isDebugMode]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      // Option can change the reported character, but the key code is still KeyD.
      if (event.code !== "KeyD" || event.isComposing) return;

      const { ctrlKey, altKey, metaKey, shiftKey } = event;
      isDebugKeyHeld.current = !ctrlKey && !altKey && !metaKey && !shiftKey;

      if (ctrlKey && altKey && !metaKey && !shiftKey) {
        event.preventDefault();
        if (!event.repeat) toggleDebugMode();
      }
    }

    function clearHeldKey() {
      isDebugKeyHeld.current = false;
    }

    function handleKeyUp(event: KeyboardEvent) {
      if (event.code === "KeyD") clearHeldKey();
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", clearHeldKey);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", clearHeldKey);
    };
  }, [toggleDebugMode]);

  function handleDebugTitleClick() {
    if (isDebugKeyHeld.current) toggleDebugMode();
  }

  const [kosState, setKosState] = useState<KosState>({
    current: 0,
    highestReached: 0,
  });
  const kos = kosState.current;

  const setKos = useCallback((update: SetStateAction<number>) => {
    setKosState((currentState) => {
      const nextKos =
        typeof update === "function" ? update(currentState.current) : update;

      return {
        current: nextKos,
        highestReached: Math.max(currentState.highestReached, nextKos),
      };
    });
  }, []);

  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>("day");
  const dayNightPhaseTiming = useRef<DayNightPhaseTiming | null>(null);
  const [isDawnDisplayDelayed, setIsDawnDisplayDelayed] = useState(false);
  const [breakfastReward, setBreakfastReward] = useState<number | null>(null);
  const [upgrades, setUpgrades] = useState(startingUpgrades);

  const [permanentUpgrades, setPermanentUpgrades] = useState(
    startingPermanentUpgrades,
  );

  const [completedEventIds, setCompletedEventIds] = useState<EventId[]>([]);
  const [wetWoodCompletions, setWetWoodCompletions] = useState(0);

  const [delayedPermanentUpgradeIds, setDelayedPermanentUpgradeIds] = useState<
    string[]
  >([]);

  const hasWaffleIronAppeared =
    delayedPermanentUpgradeIds.includes("waffleIron");

  const permanentUnlockTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const scheduledPermanentUnlockIdsRef = useRef<string[]>([]);

  const [introEventStep, setIntroEventStep] = useState<IntroEventStep>(
    "waitingForFirstNight",
  );

  const [activeEventId, setActiveEventId] = useState<EventId | null>(null);
  const [eventTimeRemaining, setEventTimeRemaining] = useState(0);
  const [isWinterStormPending, setIsWinterStormPending] = useState(false);
  const [isFirstWetWoodDue, setIsFirstWetWoodDue] = useState(false);
  const winterStartedAtRef = useRef<number | null>(null);

  const [activeWaffle, setActiveWaffle] = useState<ActiveWaffle | null>(null);
  const [waffleBonusTimeRemaining, setWaffleBonusTimeRemaining] = useState(0);
  const nextWaffleIdRef = useRef(0);
  const nextWaffleSpawnAtRef = useRef<number | null>(null);

  const [autoClickers, setAutoClickers] = useState<AutoClicker[]>([]);
  const autoClickTimeoutsRef = useRef(new Set<ReturnType<typeof setTimeout>>());
  const nextAutoClickerIdRef = useRef(0);

  const isNightRef = useRef(false);
  const lastNeighborVisitEndedAtRef = useRef<number | null>(null);
  const eventKosSettingsRef = useRef({ isManualKosOnly: false, multiplier: 1 });

  const [lastEventId, setLastEventId] = useState<EventId | null>(null);

  const [isRandomEventsUnlocked, setIsRandomEventsUnlocked] = useState(false);

  const [pendingPriorityEventId, setPendingPriorityEventId] =
    useState<EventId | null>(null);

  const [neighborVisit, setNeighborVisit] = useState<{
    number: number;
    durationSeconds: number;
  } | null>(null);

  const [debugEvent, setDebugEvent] = useState<DebugEvent | null>(null);
  const debugEventCountsRef = useRef({ runs: 0, neighborVisits: 0 });
  const isDebugEventActive = debugEvent !== null;
  const visibleEventId = debugEvent?.id ?? activeEventId;
  const visibleEventTimeRemaining = debugEvent?.timeRemaining ?? eventTimeRemaining;
  const isWinter = completedEventIds.includes("firstSnow");
  const isWinterSnowfall = isWinter && visibleEventId === "rain";
  const isStarrySkyActive = visibleEventId === "starrySky";
  const isAuroraActive = visibleEventId === "northernLights";
  const isNightSkyEventVisible = isStarrySkyActive || isAuroraActive;
  const hasNightSkyEvent =
    isNightSkyEventVisible ||
    activeEventId === "starrySky" ||
    activeEventId === "northernLights";
  const displayTimeOfDay =
    isNightSkyEventVisible || isDawnDisplayDelayed ? "night" : timeOfDay;
  const activeEventConfig: GameEvent | null = isWinterSnowfall
    ? WINTER_SNOWFALL_EVENT
    : visibleEventId
      ? GAME_BALANCE.events[visibleEventId]
      : null;
  const isManualKosOnly = activeEventConfig?.effects.manualKosOnly === true;
  const kosGainMultiplier = activeEventConfig?.effects.kosGainMultiplier ?? 1;
  const knockingAtNight = GAME_BALANCE.winterSequence.knockingAtNight;
  const knockingElapsedSeconds = visibleEventId === "knockingAtNight"
    ? GAME_BALANCE.events.knockingAtNight.durationSeconds - visibleEventTimeRemaining
    : -1;
  const isKnocking = knockingAtNight.knockAtSeconds.includes(knockingElapsedSeconds);
  const firstSnowProgress =
    visibleEventId === "firstSnow"
      ? 1 - visibleEventTimeRemaining / GAME_BALANCE.events.firstSnow.durationSeconds
      : null;
  const winterSnowfallProgress = isWinterSnowfall
    ? 1 - visibleEventTimeRemaining / WINTER_SNOWFALL_EVENT.durationSeconds
    : null;
  const visibleNeighborVisit = debugEvent
    ? { number: debugEvent.neighborVisitNumber, durationSeconds: debugEvent.durationSeconds }
    : neighborVisit;

  function getUpgradeLevel(upgradeId: string) {
    return upgrades.find((upgrade) => upgrade.id === upgradeId)?.level ?? 0;
  }

  function isPermanentUpgradeOwned(upgradeId: string) {
    return (
      permanentUpgrades.find((upgrade) => upgrade.id === upgradeId)?.isOwned ??
      false
    );
  }

  const isFirstSnowPending = isPermanentUpgradeOwned("troll") && !isWinter;
  const winterCabinOpacity = isWinter
    ? 1
    : visibleEventId === "firstSnow"
      ? 1 - Math.min(
          1,
          Math.max(0, visibleEventTimeRemaining - 1) / WINTER_CABIN_FADE_SECONDS,
        )
      : 0;

  const fireplaceLevel = getUpgradeLevel("fireplace");
  const coffeeLevel = getUpgradeLevel("coffee");
  const candleLevel = getUpgradeLevel("candle");

  function getEventDurationSeconds(eventConfig: GameEvent | null) {
    if (!eventConfig) return 0;

    if (eventConfig.durationSecondsOverrides) {
      const matchingOverride = eventConfig.durationSecondsOverrides.find(
        (override) => isPermanentUpgradeOwned(override.permanentUpgradeId),
      );

      if (matchingOverride) {
        return matchingOverride.durationSeconds;
      }
    }

    if (eventConfig.durationSecondsByUpgradeLevel) {
      const durationConfig = eventConfig.durationSecondsByUpgradeLevel;

      const eventUpgradeLevel = Math.max(
        0,
        getUpgradeLevel(durationConfig.upgradeId) -
          (durationConfig.levelOffset ?? 0),
      );

      if (eventUpgradeLevel > 0) {
        return (
          durationConfig.secondsByLevel[eventUpgradeLevel - 1] ??
          eventConfig.durationSeconds
        );
      }
    }

    return eventConfig.durationSeconds;
  }

  function getEventEffectText(eventConfig: GameEvent | null) {
    if (!eventConfig) return "";

    if (visibleEventId === "rain") {
      return `+${Math.round(eventKosPerSecondBonus * 100)}% Kos/sek`;
    }

    if (eventConfig.effectTextOverrides) {
      const matchingOverride = eventConfig.effectTextOverrides.find(
        (override) => isPermanentUpgradeOwned(override.permanentUpgradeId),
      );

      if (matchingOverride) {
        return matchingOverride.effectText;
      }
    }

    if (eventConfig.effectTextByUpgradeLevel) {
      const effectTextConfig = eventConfig.effectTextByUpgradeLevel;

      const eventUpgradeLevel = Math.max(
        0,
        getUpgradeLevel(effectTextConfig.upgradeId) -
          (effectTextConfig.levelOffset ?? 0),
      );

      if (eventUpgradeLevel > 0) {
        const textByLevel = isNight
          ? effectTextConfig.nightTextByLevel
          : effectTextConfig.dayTextByLevel;

        return textByLevel[eventUpgradeLevel - 1] ?? eventConfig.effectText;
      }
    }

    return eventConfig.effectText;
  }

  const isWindowCandlesOwned = isPermanentUpgradeOwned("windowCandles");

  const windowCandlesLevel = isWindowCandlesOwned
    ? Math.max(0, candleLevel - GAME_BALANCE.upgrades.candle.baseMaxLevel)
    : 0;

  const cabinHelperLevel = getUpgradeLevel("cabinHelper");

  //Waffelstuff - start
  const waffleLevel = getUpgradeLevel("waffle");
  const isWaffleBonusActive = waffleBonusTimeRemaining > 0 && !isManualKosOnly;

  const isWaffleHelperFrenzyActive =
    waffleLevel >= 10 && cabinHelperLevel > 0 && isWaffleBonusActive;

  const waffleHelperFrenzyActualMultiplier = isWaffleHelperFrenzyActive
    ? (GAME_BALANCE.upgrades.waffle.helperFrenzyActualMultiplierByHelperLevel[
        cabinHelperLevel - 1
      ] ?? 1)
    : 1;

  const waffleHelperFrenzyVisualExtraClicks = isWaffleHelperFrenzyActive
    ? (GAME_BALANCE.upgrades.waffle.helperFrenzyVisualExtraClicksByHelperLevel[
        cabinHelperLevel - 1
      ] ?? 0)
    : 0;
  //Waffelstuff - end

  const isCuckooClockOwned = isPermanentUpgradeOwned("cuckooClock");
  const hasUnlockedDayNight =
    isCuckooClockOwned || candleLevel >= GAME_BALANCE.dayNightUnlockCandleLevel;

  const isCabinCold = fireplaceLevel < WARM_CABIN_FIREPLACE_LEVEL;
  const isNight = timeOfDay === "night";

  const rawCoffeeClickBonus = GAME_BALANCE.upgrades.coffee.clickBonusPerLevel
    .slice(0, coffeeLevel)
    .reduce((total, bonus) => total + bonus, 0);

  const coffeeClickBonusMultiplier = isPermanentUpgradeOwned("marshmallows")
    ? GAME_BALANCE.permanentUpgrades.marshmallows.cocoaClickBonusMultiplier
    : 1;

  const coffeeClickBonus = Math.round(
    rawCoffeeClickBonus * coffeeClickBonusMultiplier,
  );

  const cabinHelperClicksPerCycle =
    cabinHelperLevel > 0
      ? (GAME_BALANCE.upgrades.cabinHelper.clicksPerCycleByLevel[
          cabinHelperLevel - 1
        ] ?? 0)
      : 0;

  const cabinHelperVisualClicksPerCycle =
    cabinHelperLevel > 0
      ? (GAME_BALANCE.upgrades.cabinHelper.visualClicksPerCycleByLevel[
          cabinHelperLevel - 1
        ] ?? 0)
      : 0;

  const fireplaceKosPerSecond =
    GAME_BALANCE.upgrades.fireplace.kosPerSecondByLevel
      .slice(0, fireplaceLevel)
      .reduce((total, kosPerSecond) => total + kosPerSecond, 0);

  const baseCandleLevel = Math.min(
    candleLevel,
    GAME_BALANCE.upgrades.candle.baseMaxLevel,
  );

  const baseCandleKosPerSecond =
    baseCandleLevel * GAME_BALANCE.upgrades.candle.kosPerSecondPerLevel;

  const windowCandlesKosPerSecond =
    GAME_BALANCE.upgrades.candle.windowCandlesKosPerSecondByLevel
      .slice(0, windowCandlesLevel)
      .reduce((total, kosPerSecond) => total + kosPerSecond, 0);

  const candleKosPerSecond = baseCandleKosPerSecond + windowCandlesKosPerSecond;

  const boardGamesKosPerSecond = GAME_BALANCE.upgrades.boardGames.kosPerSecondByLevel
    .slice(0, getUpgradeLevel("boardGames"))
    .reduce((total, kosPerSecond) => total + kosPerSecond, 0);

  const bookcase = GAME_BALANCE.upgrades.bookcase;
  const bookcaseLevel = getUpgradeLevel("bookcase");
  const bookcaseNightMultiplier = isPermanentUpgradeOwned("woolBlanket")
    ? GAME_BALANCE.permanentUpgrades.woolBlanket.bookcaseNightMultiplier
    : bookcase.nightMultiplier;
  const bookcaseNightBonusPercent = Math.round((bookcaseNightMultiplier - 1) * 100);
  const isBookcaseNightBonusActive =
    bookcaseLevel > 0 && displayTimeOfDay === "night" && !isManualKosOnly;
  const bookcaseKosPerSecond =
    bookcase.kosPerSecondByLevel
      .slice(0, bookcaseLevel)
      .reduce((total, kosPerSecond) => total + kosPerSecond, 0) *
    (isBookcaseNightBonusActive ? bookcaseNightMultiplier : 1);

  const breakfastLevel = getUpgradeLevel("breakfast");
  const breakfastKosPerSecond = GAME_BALANCE.upgrades.breakfast.kosPerSecondByLevel
    .slice(0, breakfastLevel)
    .reduce((total, kosPerSecond) => total + kosPerSecond, 0);

  const eventFireplaceMultiplier =
    activeEventConfig?.effects.fireplaceMultiplier ?? 1;
  const campfireLevel = getUpgradeLevel("campfire");
  const eventCampfireMultiplier = activeEventConfig?.effects.campfireMultiplier ?? 1;
  const campfireMultiplier = isPermanentUpgradeOwned("grillSausages")
    ? GAME_BALANCE.permanentUpgrades.grillSausages.campfireMultiplier
    : 1;
  const campfireKosPerSecond =
    GAME_BALANCE.upgrades.campfire.kosPerSecondByLevel
      .slice(0, campfireLevel)
      .reduce((total, kosPerSecond) => total + kosPerSecond, 0) *
    campfireMultiplier *
    eventCampfireMultiplier;

  const baseKosPerSecond =
    fireplaceKosPerSecond * eventFireplaceMultiplier +
    candleKosPerSecond +
    boardGamesKosPerSecond +
    bookcaseKosPerSecond +
    breakfastKosPerSecond +
    campfireKosPerSecond;

  const storeWindowsRainBonus =
    visibleEventId === "rain" && isPermanentUpgradeOwned("storeWindows")
      ? GAME_BALANCE.permanentUpgrades.storeWindows
          .rainKosPerSecondBonusIncrease
      : 0;

  const levelEffect = activeEventConfig?.effects.kosPerSecondBonusByUpgradeLevel;
  const levelBasedEventKosPerSecondBonus = levelEffect
    ? (() => {
        const eventUpgradeLevel = Math.max(
          0,
          getUpgradeLevel(levelEffect.upgradeId) -
            (levelEffect.levelOffset ?? 0),
        );

        if (eventUpgradeLevel <= 0) return 0;

        const baseBonus =
          levelEffect.bonusByLevel[eventUpgradeLevel - 1] ?? 0;

        const nightExtraBonus = isNight
          ? (levelEffect.nightExtraBonusByLevel?.[eventUpgradeLevel - 1] ?? 0)
          : 0;

        return baseBonus + nightExtraBonus;
      })()
    : 0;

  const baseEventKosPerSecondBonus =
    activeEventConfig?.effects.kosPerSecondBonus ?? 0;

  const eventKosPerSecondBonusOverride =
    activeEventConfig?.effects.kosPerSecondBonusOverrides?.find((override) =>
      isPermanentUpgradeOwned(override.permanentUpgradeId),
    )?.kosPerSecondBonus;

  const eventKosPerSecondBonus =
    (eventKosPerSecondBonusOverride ?? baseEventKosPerSecondBonus) +
    levelBasedEventKosPerSecondBonus +
    storeWindowsRainBonus;

  const eventKosPerSecondMultiplier =
    getEventKosPerSecondMultiplier(activeEventConfig);

  const waffleKosPerSecondBonus =
    isWaffleBonusActive && waffleLevel > 0
      ? (GAME_BALANCE.upgrades.waffle.kosPerSecondBonusByLevel[
          waffleLevel - 1
        ] ?? 0)
      : 0;

  const waffleClickBonusPercent =
    isWaffleBonusActive && waffleLevel > 0
      ? (GAME_BALANCE.upgrades.waffle.clickBonusDuringEffectByLevel[
          waffleLevel - 1
        ] ?? 0)
      : 0;

  const currentNightBonus =
    windowCandlesLevel > 0
      ? (GAME_BALANCE.upgrades.candle.windowCandlesNightBonusByLevel[
          windowCandlesLevel - 1
        ] ?? NIGHT_BONUS)
      : NIGHT_BONUS;
  const nightBonusMultiplier = activeEventConfig?.effects.nightBonusMultiplier ?? 1;
  const effectiveNightBonus =
    displayTimeOfDay === "night" ? currentNightBonus * nightBonusMultiplier : 0;

  const totalKosPerSecondBonus =
    effectiveNightBonus +
    eventKosPerSecondBonus +
    waffleKosPerSecondBonus;

  const kosPerSecond = isManualKosOnly
    ? 0
    : Math.max(
        0,
        baseKosPerSecond *
          (1 + totalKosPerSecondBonus) *
          eventKosPerSecondMultiplier *
          kosGainMultiplier,
      );

  const visibleUpgrades = upgrades.filter((upgrade) => {
    if (
      upgrade.unlockStage === "later" ||
      (upgrade.unlockStage === "afterCabinWarm" && isCabinCold) ||
      (upgrade.unlockStage === "afterFirstSnow" && !isWinter)
    ) {
      return false;
    }

    if (upgrade.requiredUpgradeLevel) {
      const requiredLevel = getUpgradeLevel(
        upgrade.requiredUpgradeLevel.upgradeId,
      );

      if (requiredLevel < upgrade.requiredUpgradeLevel.level) {
        return false;
      }
    }

    if (upgrade.requiredPermanentUpgradeId) {
      if (!isPermanentUpgradeOwned(upgrade.requiredPermanentUpgradeId)) {
        return false;
      }
    }

    return true;
  });

  const eventChangesKosPerSecond =
    isManualKosOnly ||
    kosGainMultiplier !== 1 ||
    nightBonusMultiplier !== 1 ||
    eventKosPerSecondMultiplier !== 1 ||
    eventKosPerSecondBonus !== 0 ||
    (fireplaceLevel > 0 && eventFireplaceMultiplier !== 1) ||
    (campfireLevel > 0 && eventCampfireMultiplier !== 1);

  const kosPerSecondStatus: "normal" | "positive" | "negative" =
    eventChangesKosPerSecond && activeEventConfig
      ? activeEventConfig.type
      : "normal";

  const kosPerSecondStatusIcon = eventChangesKosPerSecond
    ? activeEventConfig?.icon
    : undefined;

  const kosPerSecondStatusIconSrc = eventChangesKosPerSecond
    ? activeEventConfig?.iconSrc
    : undefined;

  const eventClickMultiplier = activeEventConfig?.effects.clickMultiplier ?? 1;

  const eventHelperMultiplier = isManualKosOnly
    ? 0
    : (activeEventConfig?.effects.helperMultiplier ?? 1);

  const baseKosPerClick = 1 + coffeeClickBonus;

  const clickKosBeforeEventGain = Math.max(
    1,
    Math.round(
      baseKosPerClick * (1 + waffleClickBonusPercent) * eventClickMultiplier,
    ),
  );
  const kosPerClick = clickKosBeforeEventGain * kosGainMultiplier;

  const cabinHelperKosPerCycle =
    cabinHelperLevel > 0
      ? clickKosBeforeEventGain *
        cabinHelperClicksPerCycle *
        waffleHelperFrenzyActualMultiplier *
        eventHelperMultiplier
      : 0;

  const cabinHelperKosPerSecond =
    (cabinHelperKosPerCycle * kosGainMultiplier) /
    (GAME_BALANCE.upgrades.cabinHelper.intervalMs / 1000);

  const visiblePermanentUpgrades = permanentUpgrades.filter((upgrade) => {
    if (
      upgrade.id === "woodshed" &&
      wetWoodCompletions < GAME_BALANCE.permanentUpgrades.woodshed.requiredWetWoodCompletions
    ) {
      return false;
    }

    if (
      upgrade.requiredKosReached !== undefined &&
      kosState.highestReached < upgrade.requiredKosReached
    ) {
      return false;
    }

    if (upgrade.requiredCompletedEventId) {
      const hasCompletedRequiredEvent = completedEventIds.includes(
        upgrade.requiredCompletedEventId as EventId,
      );

      if (!hasCompletedRequiredEvent) {
        return false;
      }
    }

    if (upgrade.unlockDelayAfterCompletedEventSeconds) {
      return delayedPermanentUpgradeIds.includes(upgrade.id);
    }

    if (upgrade.requiredUpgradeLevel) {
      const currentUpgradeLevel = getUpgradeLevel(
        upgrade.requiredUpgradeLevel.upgradeId,
      );

      if (currentUpgradeLevel < upgrade.requiredUpgradeLevel.level) {
        return false;
      }
    }

    return true;
  });

  function handleCabinClick() {
    setKos((currentKos) => currentKos + kosPerClick);
  }

  function handleWaffleClick() {
    if (!activeWaffle || isManualKosOnly) return;

    const waffleReward = GAME_BALANCE.upgrades.waffle.directKosReward * kosGainMultiplier;
    setKos((currentKos) => currentKos + waffleReward);

    setWaffleBonusTimeRemaining(
      GAME_BALANCE.upgrades.waffle.kosPerSecondBonusDurationSeconds,
    );

    setActiveWaffle(null);
  }

  // BARE FOR TESTING. SKAL FJERNES ----------------------------------------

  function handleDebugAddKos() {
    setKos((currentKos) => currentKos + GAME_BALANCE.debugKosAmount);
  }
  // BARE FOR TESTING. SKAL FJERNES ----------------------------------------

  const spawnAutoClickerVisual = useCallback((visualDurationMs: number) => {
    const burstSettings = GAME_BALANCE.autoClickBurst;

    const clicker: AutoClicker = {
      id: nextAutoClickerIdRef.current,
      visualDurationMs,
      xPercent: getRandomPercent(
        burstSettings.xMinPercent,
        burstSettings.xMaxPercent,
      ),
      yPercent: getRandomPercent(
        burstSettings.yMinPercent,
        burstSettings.yMaxPercent,
      ),
    };

    nextAutoClickerIdRef.current += 1;

    setAutoClickers((currentClickers) => [...currentClickers, clicker]);

    const removeTimer = setTimeout(() => {
      autoClickTimeoutsRef.current.delete(removeTimer);
      setAutoClickers((currentClickers) =>
        currentClickers.filter(
          (currentClicker) => currentClicker.id !== clicker.id,
        ),
      );
    }, visualDurationMs);

    autoClickTimeoutsRef.current.add(removeTimer);
  }, []);

  const runAutoClickSequence = useCallback(
    (clickCount: number, kosPerAutoClick: number, options: AutoClickSequenceOptions = {}) => {
      const {
        shouldClick,
        staggerMs = GAME_BALANCE.autoClickBurst.staggerMs,
        visualDurationMs = GAME_BALANCE.autoClickBurst.visualDurationMs,
      } = options;

      for (let index = 0; index < clickCount; index++) {
        const clickTimer = setTimeout(() => {
          autoClickTimeoutsRef.current.delete(clickTimer);
          const { isManualKosOnly, multiplier } = eventKosSettingsRef.current;
          if (isManualKosOnly || (shouldClick && !shouldClick())) return;
          spawnAutoClickerVisual(visualDurationMs);
          setKos((currentKos) => currentKos + kosPerAutoClick * multiplier);
        }, index * staggerMs);

        autoClickTimeoutsRef.current.add(clickTimer);
      }
    },
    [setKos, spawnAutoClickerVisual],
  );

  function handleDebugAutoClickBurst() {
    if (isManualKosOnly) return;
    runAutoClickSequence(GAME_BALANCE.autoClickBurst.count, clickKosBeforeEventGain);
  }

  function handleDebugSpawnWaffle() {
    setActiveWaffle({
      id: nextWaffleIdRef.current,
      xPercent: getRandomPercent(
        GAME_BALANCE.upgrades.waffle.xMinPercent,
        GAME_BALANCE.upgrades.waffle.xMaxPercent,
      ),
      yPercent: getRandomPercent(
        GAME_BALANCE.upgrades.waffle.yMinPercent,
        GAME_BALANCE.upgrades.waffle.yMaxPercent,
      ),
    });

    nextWaffleIdRef.current += 1;
    nextWaffleSpawnAtRef.current = null;
  }

  function handleBuyUpgrade(upgradeId: string) {
    const upgrade = upgrades.find(
      (currentUpgrade) => currentUpgrade.id === upgradeId,
    );

    if (!upgrade) return;

    const isMaxLevel =
      upgrade.maxLevel !== undefined && upgrade.level >= upgrade.maxLevel;

    if (isMaxLevel) return;
    if (kos < upgrade.nextCost) return;

    setKos((currentKos) => currentKos - upgrade.nextCost);

    setUpgrades((currentUpgrades) =>
      currentUpgrades.map((currentUpgrade) => {
        if (currentUpgrade.id !== upgradeId) {
          return currentUpgrade;
        }

        return {
          ...currentUpgrade,
          level: currentUpgrade.level + 1,
          nextCost:
            getNextUpgradeCost(upgrade.id, upgrade.level + 1) ??
            upgrade.nextCost,
        };
      }),
    );
  }

  function handleBuyPermanentUpgrade(upgradeId: string) {
    const upgrade = visiblePermanentUpgrades.find(
      (currentUpgrade) => currentUpgrade.id === upgradeId,
    );

    if (!upgrade) return;
    if (upgrade.isOwned) return;
    if (kos < upgrade.cost) return;

    setKos((currentKos) => currentKos - upgrade.cost);

    setPermanentUpgrades((currentPermanentUpgrades) =>
      currentPermanentUpgrades.map((currentUpgrade) => {
        if (currentUpgrade.id !== upgradeId) {
          return currentUpgrade;
        }

        return {
          ...currentUpgrade,
          isOwned: true,
        };
      }),
    );

    if (upgrade.unlocksEventId) {
      setPendingPriorityEventId(upgrade.unlocksEventId as EventId);
    }

    if (upgrade.unlocksUpgradeEvolutionId) {
      setUpgrades((currentNormalUpgrades) =>
        currentNormalUpgrades.map((normalUpgrade) => {
          if (normalUpgrade.id !== upgrade.unlocksUpgradeEvolutionId) {
            return normalUpgrade;
          }

          if (!normalUpgrade.evolution) {
            return normalUpgrade;
          }

          if (normalUpgrade.evolution.permanentUpgradeId !== upgradeId) {
            return normalUpgrade;
          }

          return {
            ...normalUpgrade,
            maxLevel:
              normalUpgrade.evolution.levelOffset +
              normalUpgrade.evolution.maxLevel,
            nextCost: normalUpgrade.evolution.unlockNextCost,
          };
        }),
      );
    }
  }

  function startEvent(eventId: EventId, source: "game" | "debug" = "game") {
    const eventConfig: GameEvent = GAME_BALANCE.events[eventId];
    if (source === "game" && !canStartEventInSeason(eventConfig, isWinter)) return;

    const durationSeconds = getEventDurationSeconds(eventConfig);

    if (source === "debug") {
      const counts = debugEventCountsRef.current;
      counts.runs += 1;
      if (eventId === "neighborSmallTalk") counts.neighborVisits += 1;

      setDebugEvent({
        id: eventId,
        runNumber: counts.runs,
        durationSeconds,
        timeRemaining: durationSeconds,
        neighborVisitNumber: counts.neighborVisits,
      });
    } else {
      setActiveEventId(eventId);
      setEventTimeRemaining(durationSeconds);

      if (eventId === "neighborSmallTalk") {
        setNeighborVisit((previousVisit) => ({
          number: (previousVisit?.number ?? 0) + 1,
          durationSeconds,
        }));
      }
    }

    const directKosChange = eventConfig.effects.directKosChange ?? 0;

    if (directKosChange !== 0) {
      setKos((currentKos) => Math.max(0, currentKos + directKosChange));
    }
  }

  // ------------------------------------------
  // -------------  useEffects.  --------------
  //-------------------------------------------

  const isEventPlaying = visibleEventId !== null;
  const nextWinterEventId = isWinterStormPending
    ? "snowstorm"
    : isFirstWetWoodDue
      ? "wetWood"
      : null;
  const isEventSlotUnavailable =
    isEventPlaying || isFirstSnowPending || nextWinterEventId !== null;
  const startFirstSnow = useEffectEvent(() => startEvent("firstSnow"));
  const startWinterPriorityEvent = useEffectEvent(
    (eventId: "snowstorm" | "wetWood") => {
      if (isEventPlaying) return;

      startEvent(eventId);
      if (eventId === "snowstorm") setIsWinterStormPending(false);
      else setIsFirstWetWoodDue(false);
    },
  );

  useEffect(() => {
    if (!isFirstSnowPending || isEventPlaying) return;

    const firstSnowTimer = setTimeout(
      () => startFirstSnow(),
      GAME_BALANCE.permanentUpgrades.troll.firstSnowDelaySeconds * 1000,
    );

    return () => clearTimeout(firstSnowTimer);
  }, [isFirstSnowPending, isEventPlaying]);

  const canScheduleFirstWetWood =
    isWinter &&
    campfireLevel >= GAME_BALANCE.winterSequence.wetWood.requiredCampfireLevel &&
    !completedEventIds.includes("wetWood");

  useEffect(() => {
    const winterStartedAt = winterStartedAtRef.current;
    if (!canScheduleFirstWetWood || winterStartedAt === null) return;

    const { firstDelaySeconds, minimumWinterSeconds } =
      GAME_BALANCE.winterSequence.wetWood;
    const winterWaitRemaining =
      minimumWinterSeconds * 1000 - (performance.now() - winterStartedAt);
    const firstWetWoodTimer = setTimeout(
      () => setIsFirstWetWoodDue(true),
      Math.max(firstDelaySeconds * 1000, winterWaitRemaining),
    );

    return () => clearTimeout(firstWetWoodTimer);
  }, [canScheduleFirstWetWood]);

  useEffect(() => {
    if (!nextWinterEventId || isEventPlaying || isFirstSnowPending) return;

    const priorityTimer = setTimeout(() => startWinterPriorityEvent(nextWinterEventId), 0);
    return () => clearTimeout(priorityTimer);
  }, [nextWinterEventId, isEventPlaying, isFirstSnowPending]);

  useEffect(() => {
    if (introEventStep !== "done") return;
    if (isEventSlotUnavailable) return;
    if (activeWaffle || waffleBonusTimeRemaining > 0) return;
    if (!pendingPriorityEventId) return;

    startEvent(pendingPriorityEventId);
    setPendingPriorityEventId(null);
  }, [
    activeWaffle,
    introEventStep,
    isEventSlotUnavailable,
    pendingPriorityEventId,
    waffleBonusTimeRemaining,
  ]);

  const startDay = useEffectEvent(() => {
    if (hasNightSkyEvent) setIsDawnDisplayDelayed(true);
    setTimeOfDay("day");

    if (isManualKosOnly) return;

    const morningKos = GAME_BALANCE.upgrades.breakfast.morningKosByLevel
      .slice(0, breakfastLevel)
      .reduce((total, kosForLevel) => total + kosForLevel, 0);
    if (morningKos <= 0) return;

    const reward = morningKos * kosGainMultiplier;
    setKos((currentKos) => currentKos + reward);
    setBreakfastReward(reward);
  });

  const isOpeningDayNightCycle =
    introEventStep === "waitingForFirstNight" ||
    (introEventStep === "waitingForDayAfterFirstNight" && timeOfDay === "night");
  const dayNightCycle = GAME_BALANCE.dayNightCycle;
  const regularPhaseLengths = isWinter ? dayNightCycle.winter : dayNightCycle;
  const dayLengthMs = isOpeningDayNightCycle
    ? dayNightCycle.introPhaseLengthMs
    : regularPhaseLengths.dayLengthMs;
  const nightLengthMs = isOpeningDayNightCycle
    ? dayNightCycle.introPhaseLengthMs
    : regularPhaseLengths.nightLengthMs;
  const readPhaseLengthMs = useEffectEvent(() => timeOfDay === "day" ? dayLengthMs : nightLengthMs);

  useEffect(() => {
    if (!hasUnlockedDayNight) return;

    const phaseLengthMs = readPhaseLengthMs();
    dayNightPhaseTiming.current = {
      timeOfDay,
      startedAtMs: performance.now(),
      lengthMs: phaseLengthMs,
    };

    const phaseTimer = setTimeout(() => {
      if (timeOfDay === "night") startDay();
      else setTimeOfDay("night");
    }, phaseLengthMs);

    return () => {
      clearTimeout(phaseTimer);
      dayNightPhaseTiming.current = null;
    };
  }, [hasUnlockedDayNight, isOpeningDayNightCycle, timeOfDay]);

  useEffect(() => {
    if (!isDawnDisplayDelayed || hasNightSkyEvent) return;

    const dawnTimer = setTimeout(
      () => setIsDawnDisplayDelayed(false),
      GAME_BALANCE.dayNightCycle.dawnDisplayDelayMs,
    );
    return () => clearTimeout(dawnTimer);
  }, [hasNightSkyEvent, isDawnDisplayDelayed]);

  useEffect(() => {
    if (breakfastReward === null) return;

    const rewardTimer = setTimeout(
      () => setBreakfastReward(null),
      GAME_BALANCE.upgrades.breakfast.rewardDisplayDurationMs +
        GAME_BALANCE.upgrades.breakfast.rewardFadeOutDurationMs,
    );
    return () => clearTimeout(rewardTimer);
  }, [breakfastReward]);

  useEffect(() => {
    eventKosSettingsRef.current = { isManualKosOnly, multiplier: kosGainMultiplier };
  }, [isManualKosOnly, kosGainMultiplier]);

  useEffect(() => {
    if (kosPerSecond <= 0) return;

    const kosTimer = setInterval(() => {
      if (eventKosSettingsRef.current.isManualKosOnly) return;
      setKos((currentKos) => currentKos + kosPerSecond);
    }, 1000);

    return () => clearInterval(kosTimer);
  }, [kosPerSecond, setKos]);

  useEffect(() => {
    const autoClickTimeouts = autoClickTimeoutsRef.current;
    return () => {
      autoClickTimeouts.forEach((timeoutId) => {
        clearTimeout(timeoutId);
      });
      autoClickTimeouts.clear();

      permanentUnlockTimersRef.current.forEach((timeoutId) => {
        clearTimeout(timeoutId);
      });
    };
  }, []);

  //Registrere første natt og første dag etter natt, for aktivering av første event.

  useEffect(() => {
    if (!hasUnlockedDayNight) return;

    if (introEventStep === "waitingForFirstNight" && timeOfDay === "night") {
      setIntroEventStep("waitingForDayAfterFirstNight");
      return;
    }

    if (
      introEventStep === "waitingForDayAfterFirstNight" &&
      timeOfDay === "day"
    ) {
      setIntroEventStep("waitingForFirstRain");
    }
  }, [hasUnlockedDayNight, timeOfDay, introEventStep]);

  useEffect(() => {
    if (introEventStep !== "waitingForFirstRain") return;
    if (timeOfDay !== "day") return;
    if (isEventSlotUnavailable) return;

    const firstRainTimer = setTimeout(() => {
      startEvent("rain");
      setIntroEventStep("rainActive");
    }, GAME_BALANCE.events.rain.firstStartDelayAfterDaySeconds * 1000);

    return () => clearTimeout(firstRainTimer);
  }, [introEventStep, isEventSlotUnavailable, timeOfDay]);

  // ---------------- HYTTEHJELPER. Start

  const canHelperClick = useEffectEvent(() => eventHelperMultiplier > 0);

  useEffect(() => {
    if (cabinHelperKosPerCycle <= 0 || cabinHelperVisualClicksPerCycle <= 0) return;

    const { intervalMs, visualDurationMs } = GAME_BALANCE.upgrades.cabinHelper;
    const helperTimer = setInterval(() => {
      const visualClickCount = Math.min(
        18,
        Math.max(
          1,
          Math.round(
            cabinHelperVisualClicksPerCycle +
              waffleHelperFrenzyVisualExtraClicks,
          ),
        ),
      );

      const kosPerVisualClick = cabinHelperKosPerCycle / visualClickCount;

      runAutoClickSequence(visualClickCount, kosPerVisualClick, {
        shouldClick: () => canHelperClick(),
        staggerMs: intervalMs / visualClickCount,
        visualDurationMs,
      });
    }, intervalMs);

    return () => clearInterval(helperTimer);
  }, [
    cabinHelperKosPerCycle,
    cabinHelperVisualClicksPerCycle,
    waffleHelperFrenzyVisualExtraClicks,
    runAutoClickSequence,
  ]);

  // -------------------- HYTTEHJELPER. End

  // -------------------- RANDOM VAFFEL TIMER. Start

  useEffect(() => {
    if (introEventStep !== "done") return;
    if (waffleLevel <= 0) return;
    if (activeWaffle) return;

    if (nextWaffleSpawnAtRef.current === null) {
      const minDelaySeconds =
        GAME_BALANCE.upgrades.waffle.minSpawnDelaySecondsByLevel[
          waffleLevel - 1
        ] ?? 240;

      const maxDelaySeconds =
        GAME_BALANCE.upgrades.waffle.maxSpawnDelaySecondsByLevel[
          waffleLevel - 1
        ] ?? 600;

      const randomDelaySeconds =
        Math.random() * (maxDelaySeconds - minDelaySeconds) + minDelaySeconds;
      const appearanceDelaySeconds = getRandomPercent(
        GAME_BALANCE.upgrades.waffle.appearanceDelayMinSeconds,
        GAME_BALANCE.upgrades.waffle.appearanceDelayMaxSeconds,
      );

      nextWaffleSpawnAtRef.current =
        Date.now() + (randomDelaySeconds + appearanceDelaySeconds) * 1000;
    }

    const timeUntilSpawn = Math.max(
      nextWaffleSpawnAtRef.current - Date.now(),
      0,
    );

    const waffleSpawnTimer = setTimeout(() => {
      setActiveWaffle({
        id: nextWaffleIdRef.current,
        xPercent: getRandomPercent(
          GAME_BALANCE.upgrades.waffle.xMinPercent,
          GAME_BALANCE.upgrades.waffle.xMaxPercent,
        ),
        yPercent: getRandomPercent(
          GAME_BALANCE.upgrades.waffle.yMinPercent,
          GAME_BALANCE.upgrades.waffle.yMaxPercent,
        ),
      });

      nextWaffleIdRef.current += 1;
      nextWaffleSpawnAtRef.current = null;
    }, timeUntilSpawn);

    return () => clearTimeout(waffleSpawnTimer);
  }, [activeWaffle, introEventStep, waffleLevel]);

  useEffect(() => {
    if (!activeWaffle) return;

    const waffleDespawnTimer = setTimeout(() => {
      setActiveWaffle(null);
    }, GAME_BALANCE.upgrades.waffle.visibleSeconds * 1000);

    return () => clearTimeout(waffleDespawnTimer);
  }, [activeWaffle]);

  useEffect(() => {
    if (waffleBonusTimeRemaining <= 0) return;

    const waffleBonusTimer = setTimeout(() => {
      setWaffleBonusTimeRemaining((currentTime) =>
        Math.max(currentTime - 1, 0),
      );
    }, 1000);

    return () => clearTimeout(waffleBonusTimer);
  }, [waffleBonusTimeRemaining]);

  // -------------------- RANDOM VAFFEL TIMER. End

  useEffect(() => {
    if (!debugEvent) return;

    const countdownTimer = setTimeout(() => {
      setDebugEvent((current) => {
        if (current !== debugEvent) return current;
        if (current.timeRemaining <= 1) return null;
        return { ...current, timeRemaining: current.timeRemaining - 1 };
      });
    }, 1000);

    return () => clearTimeout(countdownTimer);
  }, [debugEvent]);

  useEffect(() => {
    if (!activeEventId || isDebugEventActive) return;

    if (eventTimeRemaining <= 0) {
      const completedEventId = activeEventId;

      if (completedEventId === "wetWood") {
        setWetWoodCompletions((count) => count + 1);
      }

      if (completedEventId === "neighborSmallTalk" || completedEventId === "knockingAtNight") {
        lastNeighborVisitEndedAtRef.current = performance.now();
      }

      if (completedEventId === "firstSnow") {
        winterStartedAtRef.current = performance.now();
        setIsWinterStormPending(
          Math.random() < GAME_BALANCE.winterSequence.snowstormArrivalChance,
        );
      }

      setCompletedEventIds((currentEventIds) => {
        if (currentEventIds.includes(completedEventId)) {
          return currentEventIds;
        }

        return [...currentEventIds, completedEventId];
      });

      setLastEventId(completedEventId);

      setIntroEventStep((currentStep) => {
        if (completedEventId === "rain" && currentStep === "rainActive") {
          return "quietAfterRain";
        }

        if (
          completedEventId === "neighborSmallTalk" &&
          currentStep === "neighborActive"
        ) {
          return "quietAfterNeighbor";
        }

        if (completedEventId === "moose" && currentStep === "mooseActive") {
          return "quietAfterMoose";
        }

        return currentStep;
      });

      setActiveEventId(null);
      return;
    }

    const countdownTimer = setTimeout(() => {
      setEventTimeRemaining((currentTime) => Math.max(currentTime - 1, 0));
    }, 1000);

    return () => clearTimeout(countdownTimer);
  }, [activeEventId, eventTimeRemaining, isDebugEventActive]);

  // Delay for å unlocke nye upgrades
  useEffect(() => {
    permanentUpgrades.forEach((upgrade) => {
      if (!upgrade.requiredCompletedEventId) return;
      if (!upgrade.unlockDelayAfterCompletedEventSeconds) return;

      const hasCompletedRequiredEvent = completedEventIds.includes(
        upgrade.requiredCompletedEventId as EventId,
      );

      if (!hasCompletedRequiredEvent) return;

      const isAlreadyUnlocked = delayedPermanentUpgradeIds.includes(upgrade.id);
      if (isAlreadyUnlocked) return;

      const isAlreadyScheduled =
        scheduledPermanentUnlockIdsRef.current.includes(upgrade.id);

      if (isAlreadyScheduled) return;

      scheduledPermanentUnlockIdsRef.current.push(upgrade.id);

      const unlockTimer = setTimeout(() => {
        setDelayedPermanentUpgradeIds((currentIds) => {
          if (currentIds.includes(upgrade.id)) {
            return currentIds;
          }

          return [...currentIds, upgrade.id];
        });

        if (upgrade.id === "waffleIron") {
          setIntroEventStep((currentStep) =>
            currentStep === "quietAfterRain"
              ? "waitingForNeighbor"
              : currentStep,
          );
        }
      }, upgrade.unlockDelayAfterCompletedEventSeconds * 1000);

      permanentUnlockTimersRef.current.push(unlockTimer);
    });
  }, [completedEventIds, delayedPermanentUpgradeIds, permanentUpgrades]);

  useEffect(() => {
    if (introEventStep !== "waitingForNeighbor") return;
    if (!hasWaffleIronAppeared) return;
    if (timeOfDay !== "day") return;
    if (isEventSlotUnavailable) return;

    const neighborIntroTimer = setTimeout(() => {
      startEvent("neighborSmallTalk");
      setIntroEventStep("neighborActive");
    }, GAME_BALANCE.events.neighborSmallTalk.firstStartDelayAfterWaffleIronAppearsSeconds * 1000);

    return () => clearTimeout(neighborIntroTimer);
  }, [
    hasWaffleIronAppeared,
    introEventStep,
    isEventSlotUnavailable,
    timeOfDay,
  ]);

  useEffect(() => {
    if (introEventStep !== "quietAfterNeighbor") return;
    if (isEventPlaying) return;

    const mooseWaitTimer = setTimeout(() => {
      setIntroEventStep("waitingForMooseNight");
    }, GAME_BALANCE.introSequence.mooseWaitAfterNeighborSeconds * 1000);

    return () => clearTimeout(mooseWaitTimer);
  }, [introEventStep, isEventPlaying]);

  useEffect(() => {
    if (introEventStep !== "waitingForMooseNight") return;
    if (timeOfDay !== "night") return;
    if (isEventSlotUnavailable) return;

    const mooseIntroTimer = setTimeout(() => {
      startEvent("moose");
      setIntroEventStep("mooseActive");
    }, GAME_BALANCE.introSequence.mooseStartDelayAfterNightSeconds * 1000);

    return () => clearTimeout(mooseIntroTimer);
  }, [introEventStep, isEventSlotUnavailable, timeOfDay]);

  useEffect(() => {
    if (introEventStep !== "quietAfterMoose") return;
    if (isEventPlaying) return;

    const finishIntroTimer = setTimeout(() => {
      setIntroEventStep("done");
      setIsRandomEventsUnlocked(true);
    }, GAME_BALANCE.introSequence.normalEventsDelayAfterMooseSeconds * 1000);

    return () => clearTimeout(finishIntroTimer);
  }, [introEventStep, isEventPlaying]);

  const activeEvent = activeEventConfig
    ? {
        type: activeEventConfig.type,
        icon: activeEventConfig.icon,
        iconSrc: activeEventConfig.iconSrc,
        title: activeEventConfig.title,
        effectText: getEventEffectText(activeEventConfig),
        flavorText: activeEventConfig.flavorText,
        timeRemaining: visibleEventTimeRemaining,
        duration: debugEvent?.durationSeconds ?? getEventDurationSeconds(activeEventConfig),
        theme: activeEventConfig.theme,
      }
    : null;

  const visibleUpgradesForDisplay = visibleUpgrades.map((upgrade) => {
    let displayUpgrade = upgrade;

    if (
      upgrade.evolution &&
      isPermanentUpgradeOwned(upgrade.evolution.permanentUpgradeId)
    ) {
      displayUpgrade = {
        ...upgrade,
        name: upgrade.evolution.name,
        icon: upgrade.evolution.icon,
        iconSrc: upgrade.evolution.iconSrc,
        effectText: upgrade.evolution.effectText,
        flavorText: upgrade.evolution.flavorText,
        level: Math.max(0, upgrade.level - upgrade.evolution.levelOffset),
        maxLevel: upgrade.evolution.maxLevel,
      };
    }

    if (upgrade.id === "cabinHelper" && cabinHelperLevel > 0) {
      return {
        ...displayUpgrade,
        tooltipDetailText: `Bidrar nå med ca. ${Math.round(
          cabinHelperKosPerSecond,
        )} Kos/sek.`,
      };
    }

    if (upgrade.id === "bookcase") {
      return {
        ...displayUpgrade,
        effectText: `Gir Kos/sek, med ${bookcaseNightBonusPercent} % ekstra fra Bokhylla om natten.`,
      };
    }

    return displayUpgrade;
  });

  useEffect(() => {
    if (!isRandomEventsUnlocked) return;
    if (isEventSlotUnavailable) return;
    if (activeWaffle || waffleBonusTimeRemaining > 0) return;
    if (pendingPriorityEventId) return;

    const randomDelaySeconds =
      GAME_BALANCE.randomEvents.minDelaySeconds +
      Math.random() *
        (GAME_BALANCE.randomEvents.maxDelaySeconds -
          GAME_BALANCE.randomEvents.minDelaySeconds);

    const randomEventTimer = setTimeout(() => {
      const ownedPermanentUpgradeIds = permanentUpgrades
        .filter((upgrade) => upgrade.isOwned)
        .map((upgrade) => upgrade.id);
      const lastNeighborVisitEndedAt = lastNeighborVisitEndedAtRef.current;

      const nextEventId = getRandomEventId({
        isNight: isNightRef.current,
        isWinter,
        lastEventId,
        ownedPermanentUpgradeIds,
        completedEventIds,
        secondsSinceNeighborVisit: lastNeighborVisitEndedAt === null
          ? undefined
          : (performance.now() - lastNeighborVisitEndedAt) / 1000,
      });

      if (!nextEventId) return;

      startEvent(nextEventId);
    }, randomDelaySeconds * 1000);

    return () => clearTimeout(randomEventTimer);
  }, [
    isRandomEventsUnlocked,
    isEventSlotUnavailable,
    isWinter,
    activeWaffle,
    pendingPriorityEventId,
    lastEventId,
    permanentUpgrades,
    completedEventIds,
    waffleBonusTimeRemaining,
  ]);

  useEffect(() => {
    isNightRef.current = isNight;
  }, [isNight]);

  // ----------------------------------
  // ---------- RETURN START ----------
  // ----------------------------------

  return (
    <main
      className={`game game--${displayTimeOfDay}`}
      style={{ "--winter-shade": isWinter ? 1 : (firstSnowProgress ?? 0) } as CSSProperties}
    >
      <Aurora isActive={isAuroraActive} />
      <StarrySky isActive={isStarrySkyActive} />
      <TopBar
        kos={kos}
        kosPerSecond={kosPerSecond}
        breakfastReward={breakfastReward}
        rainEventTitle={isWinter ? WINTER_SNOWFALL_EVENT.title : GAME_BALANCE.events.rain.title}
        showDebugControls={isDebugMode}
        onDebugTitleClick={handleDebugTitleClick}
        kosPerSecondStatus={kosPerSecondStatus}
        kosPerSecondStatusIcon={kosPerSecondStatusIcon}
        kosPerSecondStatusIconSrc={kosPerSecondStatusIconSrc}
        onDebugAddKos={handleDebugAddKos}
        onDebugAutoClickBurst={handleDebugAutoClickBurst}
        onDebugSpawnWaffle={handleDebugSpawnWaffle}
        isDebugEventActive={isDebugEventActive}
        onDebugStartEvent={(eventId) => startEvent(eventId, "debug")}
        onDebugStopEvent={() => setDebugEvent(null)}
      />

      {visibleEventId === "moose" && (
        <MooseEventVisitor
          key={debugEvent?.runNumber ?? "game"}
          durationSeconds={
            activeEvent?.duration ?? GAME_BALANCE.events.moose.durationSeconds
          }
        />
      )}

      {visibleEventId === "flies" && (
        <CabinFlies
          key={debugEvent?.runNumber ?? "game"}
          area="screen"
          timeRemaining={visibleEventTimeRemaining}
        />
      )}

      <section className="game-area">
        <div className="cabin-indicators">
          <div className="cabin-status-row">
            <div className="day-night-indicator">
              {isManualKosOnly
                ? "Passiv Kos på pause"
                : displayTimeOfDay === "night"
                ? `🌙 Nattbonus aktiv: +${Number(
                    (effectiveNightBonus * 100).toFixed(1),
                  )}% Kos/sek`
                : "☀️ Dagtid: normal kos"}
            </div>
            {isCuckooClockOwned && (
              <CuckooClock
                phaseTiming={dayNightPhaseTiming}
                timeOfDay={timeOfDay}
                isWinter={isWinter}
              />
            )}
          </div>
          {isBookcaseNightBonusActive && (
            <div className="bookcase-night-bonus">
              <img src={bookcaseIcon} alt="" />
              <span>Bokhyllas nattbonus: +{bookcaseNightBonusPercent} %</span>
            </div>
          )}
          {isWaffleBonusActive && <div className="waffle-bonus-indicator">Vaffelbonus</div>}
        </div>

        <section className="left-side">
          <CabinArea
            loadWinterImage={isFirstSnowPending || isWinter || isDebugMode || firstSnowProgress !== null}
            winterImageOpacity={winterCabinOpacity}
            showChimneySmoke={fireplaceLevel > 0}
            kosPerClick={kosPerClick}
            onCabinClick={handleCabinClick}
            autoClickers={autoClickers}
            activeWaffle={isManualKosOnly ? null : activeWaffle}
            onWaffleClick={handleWaffleClick}
            isWaffleBonusActive={isWaffleBonusActive}
            isWaffleHelperFrenzyActive={isWaffleHelperFrenzyActive}
          >
            {visibleEventId === "flies" && (
              <CabinFlies
                key={debugEvent?.runNumber ?? "game"}
                timeRemaining={visibleEventTimeRemaining}
              />
            )}
            {visibleEventId === "hikers" && (
              <HikerTrails key={debugEvent?.runNumber ?? "game"} />
            )}
          </CabinArea>

          <CabinTraits permanentUpgrades={permanentUpgrades} />

          <EventCard
            isCabinCold={isCabinCold && !isEventPlaying}
            activeEvent={activeEvent}
            isShaking={isKnocking}
          >
            {visibleEventId === "wetWood" && <WetWoodDrips />}
            {visibleEventId === "neighborSmallTalk" && visibleNeighborVisit && (
              <NeighborSpeech
                key={debugEvent?.runNumber ?? "game"}
                visitNumber={visibleNeighborVisit.number}
                durationSeconds={visibleNeighborVisit.durationSeconds}
                timeRemaining={visibleEventTimeRemaining}
              />
            )}
            {knockingElapsedSeconds >= knockingAtNight.revealAtSeconds && (
              <NeighborSpeechBubble isEnding={visibleEventTimeRemaining <= 1}>
                {knockingAtNight.dialogue}
              </NeighborSpeechBubble>
            )}
          </EventCard>
        </section>

        <RainEffect isActive={visibleEventId === "rain" && !isWinter} />
        <SnowEffect progress={winterSnowfallProgress} behindPanels />
        <SnowstormEffect isActive={visibleEventId === "snowstorm"} />

        <UpgradesPanel
          upgrades={visibleUpgradesForDisplay}
          kos={kos}
          onBuyUpgrade={handleBuyUpgrade}
          permanentUpgrades={visiblePermanentUpgrades}
          onBuyPermanentUpgrade={handleBuyPermanentUpgrade}
          showPermanentUpgrades={visiblePermanentUpgrades.length > 0}
        />
      </section>
      <SnowEffect progress={firstSnowProgress} />
    </main>
  );
}

export default App;
