export type UpgradeUnlockStage =
  | "start"
  | "afterCabinWarm"
  | "afterFirstSnow"
  | "later";

export type Upgrade = {
  id: string;
  name: string;
  icon: string;
  iconSrc?: string;
  level: number;
  effectText: string;
  flavorText?: string;
  tooltipDetailText?: string;
  nextCost: number;
  maxLevel?: number;

  unlockStage: UpgradeUnlockStage;
  requiredUpgradeLevel?: {
    upgradeId: string;
    level: number;
  };
  requiredPermanentUpgradeId?: string;
  evolution?: {
    permanentUpgradeId: string;
    name: string;
    icon: string;
    iconSrc?: string;
    effectText: string;
    flavorText?: string;
    firstLevelEventId?: string;

    maxLevel: number;
    levelOffset: number;
    unlockNextCost: number;
  };
};

export type PermanentUpgrade = {
  id: string;
  name: string;
  traitLabel?: string;
  icon: string;
  iconSrc?: string;
  cost: number;
  effectText: string;
  isOwned: boolean;
  requiredCompletedEventId?: string;
  unlockDelayAfterCompletedEventSeconds?: number;
  requiredKosReached?: number;
  requiredUpgradeLevel?: {
    upgradeId: string;
    level: number;
  };
  unlocksUpgradeEvolutionId?: string;
  flavorText?: string;
};

export type EventTheme = {
  dark?: boolean;
  borderColor: string;
  backgroundTop: string;
  backgroundBottom: string;
  iconTint: string;
  textColor: string;
  timerColor: string;
  progressBackground: string;
  progressStart: string;
  progressEnd: string;

  nightBorderColor?: string;
  nightBackgroundTop?: string;
  nightBackgroundBottom?: string;
};

export type GameEvent = {
  title: string;
  icon: string;
  iconSrc?: string;
  type: "positive" | "negative";
  durationSeconds: number;
  effectText: string;
  flavorText?: string;

  randomWeight?: number;
  randomAfterFirstCompletion?: boolean;

  randomWeightOverrides?: readonly {
    permanentUpgradeId: string;
    randomWeight: number;
  }[];

  durationSecondsOverrides?: readonly {
    permanentUpgradeId: string;
    durationSeconds: number;
  }[];

  effectTextOverrides?: readonly {
    permanentUpgradeId: string;
    effectText: string;
  }[];

  onlyAtNight?: boolean;
  onlyDuringDay?: boolean;
  onlyInWinter?: boolean;
  requiredPermanentUpgradeId?: string;
  minimumSecondsSinceNeighborVisit?: number;

  firstStartDelayAfterDaySeconds?: number;
  firstStartDelayAfterWaffleIronAppearsSeconds?: number;

  effects: {
    manualKosOnly?: boolean;
    kosGainMultiplier?: number;
    nightBonusMultiplier?: number;
    kosPerSecondBonus?: number;
    kosPerSecondBonusOverrides?: readonly {
      permanentUpgradeId: string;
      kosPerSecondBonus: number;
    }[];
    kosPerSecondMultiplier?: number;
    directKosChange?: number;
    clickMultiplier?: number;
    helperMultiplier?: number;
    campfireMultiplier?: number;
    fireplaceMultiplier?: number;

    kosPerSecondBonusByUpgradeLevel?: {
      upgradeId: string;
      levelOffset?: number;
      bonusByLevel: readonly number[];
      nightExtraBonusByLevel?: readonly number[];
    };
  };

  durationSecondsByUpgradeLevel?: {
    upgradeId: string;
    levelOffset?: number;
    secondsByLevel: readonly number[];
  };

  effectTextByUpgradeLevel?: {
    upgradeId: string;
    levelOffset?: number;
    dayTextByLevel: readonly string[];
    nightTextByLevel: readonly string[];
  };

  theme: EventTheme;
};
