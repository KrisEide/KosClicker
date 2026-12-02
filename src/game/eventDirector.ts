import { GAME_BALANCE } from "../data/gameBalance";
import type { GameEvent } from "../types/game";

export type EventId = keyof typeof GAME_BALANCE.events;

type EventConfig = (typeof GAME_BALANCE.events)[EventId];

type GetRandomEventParams = {
  isNight: boolean;
  isWinter: boolean;
  lastEventId: EventId | null;
  ownedPermanentUpgradeIds: string[];
  completedEventIds?: readonly EventId[];
  secondsSinceNeighborVisit?: number;
};

function getRandomWeight(
  eventConfig: EventConfig,
  ownedPermanentUpgradeIds: string[],
) {
  if (!("randomWeight" in eventConfig)) {
    return 0;
  }

  let randomWeight = eventConfig.randomWeight;

  if ("randomWeightOverrides" in eventConfig) {
    const matchingOverride = eventConfig.randomWeightOverrides.find(
      (override) =>
        ownedPermanentUpgradeIds.includes(override.permanentUpgradeId),
    );

    if (matchingOverride) {
      randomWeight = matchingOverride.randomWeight;
    }
  }

  return randomWeight;
}

function getRequiredPermanentUpgradeId(eventConfig: EventConfig) {
  if (!("requiredPermanentUpgradeId" in eventConfig)) {
    return null;
  }

  return eventConfig.requiredPermanentUpgradeId;
}

function canStartAtTimeOfDay(eventConfig: GameEvent, isNight: boolean) {
  return isNight ? !eventConfig.onlyDuringDay : !eventConfig.onlyAtNight;
}

export function canStartEventInSeason(eventConfig: GameEvent, isWinter: boolean) {
  return isWinter || !eventConfig.onlyInWinter;
}

export function getRandomEventId({
  isNight,
  isWinter,
  lastEventId,
  ownedPermanentUpgradeIds,
  completedEventIds = [],
  secondsSinceNeighborVisit = 0,
}: GetRandomEventParams): EventId | null {
  const availableEvents = Object.entries(GAME_BALANCE.events).filter(
    ([eventId, eventConfig]) => {
      if (eventId === lastEventId) {
        return false;
      }

      if (!canStartEventInSeason(eventConfig, isWinter)) {
        return false;
      }

      if (
        "randomAfterFirstCompletion" in eventConfig &&
        eventConfig.randomAfterFirstCompletion &&
        !completedEventIds.some((completedId) => completedId === eventId)
      ) {
        return false;
      }

      const randomWeight = getRandomWeight(
        eventConfig,
        ownedPermanentUpgradeIds,
      );

      if (randomWeight <= 0) {
        return false;
      }

      if (!canStartAtTimeOfDay(eventConfig, isNight)) {
        return false;
      }

      if (
        "minimumSecondsSinceNeighborVisit" in eventConfig &&
        secondsSinceNeighborVisit < eventConfig.minimumSecondsSinceNeighborVisit
      ) {
        return false;
      }

      const requiredPermanentUpgradeId =
        getRequiredPermanentUpgradeId(eventConfig);

      if (
        requiredPermanentUpgradeId &&
        !ownedPermanentUpgradeIds.includes(requiredPermanentUpgradeId)
      ) {
        return false;
      }

      return true;
    },
  );

  if (availableEvents.length === 0) {
    return null;
  }

  const totalWeight = availableEvents.reduce(
    (total, [, eventConfig]) =>
      total + getRandomWeight(eventConfig, ownedPermanentUpgradeIds),
    0,
  );

  let randomValue = Math.random() * totalWeight;

  for (const [eventId, eventConfig] of availableEvents) {
    randomValue -= getRandomWeight(eventConfig, ownedPermanentUpgradeIds);

    if (randomValue <= 0) {
      return eventId as EventId;
    }
  }

  return availableEvents[0][0] as EventId;
}
