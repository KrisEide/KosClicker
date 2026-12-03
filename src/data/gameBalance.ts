import type { GameEvent } from "../types/game";
import naboIcon from "../assets/icons/nabo.png";
import elgIcon from "../assets/icons/elg.png";
import turgåerIcon from "../assets/icons/turgåer.png";

export const GAME_BALANCE = {
  debugKosAmount: 10000,

  warmCabinFireplaceLevel: 3,
  dayNightUnlockCandleLevel: 1,

  dayNightCycle: {
    introPhaseLengthMs: 100_000,
    dayLengthMs: 180_000,
    nightLengthMs: 120_000,
    winter: {
      dayLengthMs: 180_000,
      nightLengthMs: 120_000,
    },
    dawnDisplayDelayMs: 7_000,
  },
  introSequence: {
    mooseWaitAfterNeighborSeconds: 30,
    mooseStartDelayAfterNightSeconds: 8,
    normalEventsDelayAfterMooseSeconds: 20,
  },
  winterSequence: {
    snowstormArrivalChance: 0.12,
    knockingAtNight: {
      knockAtSeconds: [1, 3, 6, 8, 10, 13, 15, 19, 21, 23] as readonly number[],
      revealAtSeconds: 25,
      dialogue: "Hallo, er du våken? Det er Jensen her. Jeg kom plutselig på noe jeg glemte å fortelle deg.",
    },
    wetWood: {
      requiredCampfireLevel: 3,
      firstDelaySeconds: 90,
      minimumWinterSeconds: 300,
    },
  },
  nightBonus: 0.15,

  autoClickBurst: {
    count: 100,
    staggerMs: 360,
    visualDurationMs: 1400,

    xMinPercent: 4,
    xMaxPercent: 96,
    yMinPercent: 6,
    yMaxPercent: 90,
  },

  randomEvents: {
    minDelaySeconds: 60,
    maxDelaySeconds: 130,
  },

  events: {
    rain: {
      //Større vinduer øker % effekten her.
      title: "REGN UTE",
      icon: "🌧️",
      type: "positive",
      randomWeight: 35,
      durationSeconds: 70,
      firstStartDelayAfterDaySeconds: 10,
      effectText: "+50% Kos/sek",
      effects: {
        kosPerSecondBonus: 0.5,
      },
      theme: {
        borderColor: "rgba(75, 125, 155, 0.26)",
        backgroundTop: "rgba(235, 246, 250, 0.97)",
        backgroundBottom: "rgba(217, 234, 242, 0.95)",
        iconTint: "rgba(222, 240, 248, 0.58)",
        textColor: "rgba(45, 95, 125, 0.85)",
        timerColor: "rgba(35, 80, 110, 0.82)",
        progressBackground: "rgba(45, 95, 125, 0.14)",
        progressStart: "rgba(45, 115, 155, 0.85)",
        progressEnd: "rgba(115, 180, 210, 0.95)",

        nightBorderColor: "rgba(150, 195, 220, 0.18)",
        nightBackgroundTop: "rgba(44, 64, 78, 0.97)",
        nightBackgroundBottom: "rgba(32, 48, 60, 0.96)",
      },
    },
    neighborSmallTalk: {
      title: "NABOEN VIL SMÅPRATE",
      icon: "🧍",
      iconSrc: naboIcon,
      type: "negative",
      onlyDuringDay: true,
      randomWeight: 18,
      randomWeightOverrides: [
        {
          permanentUpgradeId: "screeningHedge",
          randomWeight: 10,
        },
      ],
      durationSeconds: 50,
      durationSecondsOverrides: [
        {
          permanentUpgradeId: "screeningHedge",
          durationSeconds: 25,
        },
      ],
      firstStartDelayAfterWaffleIronAppearsSeconds: 30,
      effectText: "-100% Kos/sek",
      flavorText:
        "Naboen har sett røyk fra pipa og vil bare slå av en liten prat. Det blir aldri en liten prat.",
      effects: {
        kosPerSecondMultiplier: 0,
        helperMultiplier: 0,
      },
      theme: {
        borderColor: "rgba(130, 78, 48, 0.28)",
        backgroundTop: "rgba(252, 237, 220, 0.97)",
        backgroundBottom: "rgba(235, 213, 190, 0.95)",
        iconTint: "rgba(238, 205, 172, 0.62)",
        textColor: "rgba(118, 72, 42, 0.9)",
        timerColor: "rgba(105, 60, 35, 0.88)",
        progressBackground: "rgba(118, 72, 42, 0.16)",
        progressStart: "rgba(142, 77, 43, 0.85)",
        progressEnd: "rgba(205, 132, 74, 0.95)",

        nightBorderColor: "rgba(160, 105, 68, 0.24)",
        nightBackgroundTop: "rgba(69, 47, 36, 0.97)",
        nightBackgroundBottom: "rgba(48, 35, 28, 0.96)",
      },
    },
    cracklingBirchwood: {
      title: "KNITRENDE PEISKOS",
      icon: "💥",
      type: "positive",
      randomWeight: 18,
      requiredPermanentUpgradeId: "largeFireplace",
      durationSeconds: 30,
      effectText: "+0% Kos/sek",
      effects: {
        kosPerSecondBonus: 0,
        kosPerSecondBonusByUpgradeLevel: {
          upgradeId: "fireplace",
          levelOffset: 10,
          bonusByLevel: [
            0.1, 0.11, 0.12, 0.13, 0.14, 0.15, 0.16, 0.17, 0.18, 0.2,
          ],
          nightExtraBonusByLevel: [
            0.05, 0.06, 0.07, 0.08, 0.1, 0.12, 0.14, 0.16, 0.18, 0.2,
          ],
        },
      },
      durationSecondsByUpgradeLevel: {
        upgradeId: "fireplace",
        levelOffset: 10,
        secondsByLevel: [20, 25, 30, 35, 40, 50, 60, 75, 90, 120],
      },
      effectTextByUpgradeLevel: {
        upgradeId: "fireplace",
        levelOffset: 10,
        dayTextByLevel: [
          "+10% Kos/sek",
          "+11% Kos/sek",
          "+12% Kos/sek",
          "+13% Kos/sek",
          "+14% Kos/sek",
          "+15% Kos/sek",
          "+16% Kos/sek",
          "+17% Kos/sek",
          "+18% Kos/sek",
          "+20% Kos/sek",
        ],
        nightTextByLevel: [
          "+15% Kos/sek (+5% natt)",
          "+17% Kos/sek (+6% natt)",
          "+19% Kos/sek (+7% natt)",
          "+21% Kos/sek (+8% natt)",
          "+24% Kos/sek (+10% natt)",
          "+27% Kos/sek (+12% natt)",
          "+30% Kos/sek (+14% natt)",
          "+33% Kos/sek (+16% natt)",
          "+36% Kos/sek (+18% natt)",
          "+40% Kos/sek (+20% natt)",
        ],
      },
      theme: {
        borderColor: "rgba(176, 92, 36, 0.3)",
        backgroundTop: "rgba(255, 239, 214, 0.98)",
        backgroundBottom: "rgba(239, 209, 174, 0.96)",
        iconTint: "rgba(255, 218, 158, 0.62)",
        textColor: "rgba(126, 68, 28, 0.9)",
        timerColor: "rgba(104, 54, 24, 0.88)",
        progressBackground: "rgba(126, 68, 28, 0.16)",
        progressStart: "rgba(180, 83, 32, 0.9)",
        progressEnd: "rgba(255, 174, 74, 0.95)",

        nightBorderColor: "rgba(255, 170, 80, 0.32)",
        nightBackgroundTop: "rgba(84, 47, 28, 0.98)",
        nightBackgroundBottom: "rgba(48, 31, 24, 0.96)",
      },
    },

    moose: {
      title: "ELG UTENFOR HYTTA",
      icon: "🫎",
      iconSrc: elgIcon,
      type: "positive",
      randomWeight: 20,

      durationSeconds: 40,
      durationSecondsOverrides: [
        {
          permanentUpgradeId: "binoculars",
          durationSeconds: 60,
        },
      ],
      onlyAtNight: true,
      effectText: "+150% Kos/sek",
      effectTextOverrides: [
        {
          permanentUpgradeId: "binoculars",
          effectText: "+200% Kos/sek",
        },
      ],
      effects: {
        kosPerSecondBonus: 1.5,
        kosPerSecondBonusOverrides: [
          {
            permanentUpgradeId: "binoculars",
            kosPerSecondBonus: 2,
          },
        ],
      },
      theme: {
        borderColor: "rgba(78, 117, 68, 0.3)",
        backgroundTop: "rgba(234, 244, 225, 0.97)",
        backgroundBottom: "rgba(214, 232, 202, 0.95)",
        iconTint: "rgba(211, 232, 195, 0.62)",
        textColor: "rgba(62, 98, 51, 0.9)",
        timerColor: "rgba(52, 82, 43, 0.88)",
        progressBackground: "rgba(62, 98, 51, 0.15)",
        progressStart: "rgba(76, 124, 58, 0.88)",
        progressEnd: "rgba(132, 176, 92, 0.95)",

        nightBorderColor: "rgba(132, 176, 92, 0.26)",
        nightBackgroundTop: "rgba(36, 55, 38, 0.97)",
        nightBackgroundBottom: "rgba(24, 39, 29, 0.96)",
      },
    },

    starrySky: {
      title: "Stjerneklar himmel",
      icon: "✨",
      type: "positive",
      randomWeight: 18,
      onlyAtNight: true,
      durationSeconds: 60,
      effectText: "Stjernene lyser opp natta. Dobbel nattbonus.",
      effects: {
        nightBonusMultiplier: 2,
      },
      theme: {
        dark: true,
        borderColor: "#686eaa",
        backgroundTop: "#2d375d",
        backgroundBottom: "#1b223c",
        iconTint: "#424d78",
        textColor: "#dde5fc",
        timerColor: "#e6ebff",
        progressBackground: "#495678",
        progressStart: "#98a9ee",
        progressEnd: "#d6e1ff",
      },
    },

    northernLights: {
      title: "Nordlys",
      icon: "🌌",
      type: "positive",
      randomWeight: 7,
      onlyAtNight: true,
      durationSeconds: 60,
      effectText: "Nordlyset danser over hytta. Du får dobbelt så mye Kos.",
      effects: {
        kosGainMultiplier: 2,
      },
      theme: {
        dark: true,
        borderColor: "#5b9d93",
        backgroundTop: "#203e4b",
        backgroundBottom: "#182633",
        iconTint: "#315367",
        textColor: "#d7eee8",
        timerColor: "#dcf9f0",
        progressBackground: "#39585b",
        progressStart: "#5ca696",
        progressEnd: "#b7e7c7",
      },
    },

    hikers: {
      title: "TURGÅERE PÅ TOMTA",
      icon: "🥾",
      iconSrc: turgåerIcon,
      type: "negative",
      randomWeight: 12,
      durationSeconds: 35,
      effectText: "-1000 Kos, -70% Kos/sek",
      flavorText:
        "Noen har bestemt at den raskeste veien til stien går rett over tomta di.",
      effects: {
        directKosChange: -1000,
        kosPerSecondBonus: -0.7,
      },
      theme: {
        borderColor: "rgba(126, 91, 58, 0.3)",
        backgroundTop: "rgba(248, 235, 218, 0.97)",
        backgroundBottom: "rgba(232, 211, 188, 0.95)",
        iconTint: "rgba(230, 198, 164, 0.62)",
        textColor: "rgba(112, 75, 43, 0.9)",
        timerColor: "rgba(96, 62, 35, 0.88)",
        progressBackground: "rgba(112, 75, 43, 0.16)",
        progressStart: "rgba(135, 82, 39, 0.86)",
        progressEnd: "rgba(197, 137, 72, 0.95)",

        nightBorderColor: "rgba(176, 118, 72, 0.24)",
        nightBackgroundTop: "rgba(70, 47, 33, 0.97)",
        nightBackgroundBottom: "rgba(48, 35, 27, 0.96)",
      },
    },

    flies: {
      title: "FLUENE TAR OVER HYTTA",
      icon: "🪰",
      type: "negative",
      randomWeight: 18,
      durationSeconds: 60,
      effectText: "-70% klikk, -70% Hyttehjelper",
      effects: {
        clickMultiplier: 0.3,
        helperMultiplier: 0.3,
      },
      theme: {
        borderColor: "rgba(112, 112, 50, 0.28)",
        backgroundTop: "rgba(247, 243, 210, 0.97)",
        backgroundBottom: "rgba(230, 224, 177, 0.95)",
        iconTint: "rgba(230, 222, 156, 0.62)",
        textColor: "rgba(98, 92, 38, 0.92)",
        timerColor: "rgba(82, 77, 31, 0.88)",
        progressBackground: "rgba(98, 92, 38, 0.16)",
        progressStart: "rgba(128, 118, 38, 0.86)",
        progressEnd: "rgba(198, 180, 64, 0.95)",

        nightBorderColor: "rgba(175, 160, 74, 0.24)",
        nightBackgroundTop: "rgba(62, 58, 31, 0.97)",
        nightBackgroundBottom: "rgba(42, 40, 25, 0.96)",
      },
    },
    firstSnow: {
      title: "De første snøfnuggene",
      icon: "❄️",
      type: "positive",
      durationSeconds: 80,
      effectText: "Årets første snø daler ned over hytta.",
      effects: {},
      theme: {
        borderColor: "rgba(92, 137, 176, 0.28)",
        backgroundTop: "rgba(249, 252, 255, 0.98)",
        backgroundBottom: "rgba(226, 239, 249, 0.97)",
        iconTint: "rgba(199, 225, 245, 0.65)",
        textColor: "rgba(47, 87, 123, 0.95)",
        timerColor: "rgba(50, 92, 127, 0.90)",
        progressBackground: "rgba(74, 111, 150, 0.15)",
        progressStart: "rgba(94, 151, 197, 0.92)",
        progressEnd: "rgba(127, 180, 221, 0.96)",
        nightBorderColor: "rgba(153, 199, 230, 0.28)",
        nightBackgroundTop: "rgba(49, 73, 96, 0.98)",
        nightBackgroundBottom: "rgba(35, 53, 74, 0.97)",
      },
    },
    snowstorm: {
      title: "SNØSTORM",
      icon: "🌨️",
      type: "negative",
      randomWeight: 16,
      onlyInWinter: true,
      durationSeconds: 60,
      effectText: "Bålkos og Hyttehjelper tar pause.",
      effects: {
        campfireMultiplier: 0,
        helperMultiplier: 0,
      },
      theme: {
        borderColor: "rgba(66, 100, 133, 0.38)",
        backgroundTop: "rgba(235, 244, 250, 0.98)",
        backgroundBottom: "rgba(180, 201, 219, 0.98)",
        iconTint: "rgba(211, 231, 248, 0.68)",
        textColor: "rgba(44, 77, 108, 0.96)",
        timerColor: "rgba(43, 70, 99, 0.94)",
        progressBackground: "rgba(48, 88, 124, 0.18)",
        progressStart: "rgba(65, 108, 145, 0.94)",
        progressEnd: "rgba(126, 172, 209, 0.96)",
        nightBorderColor: "rgba(139, 180, 214, 0.36)",
        nightBackgroundTop: "rgba(53, 76, 104, 0.98)",
        nightBackgroundBottom: "rgba(30, 46, 66, 0.98)",
      },
    },
    wetWood: {
      title: "VÅT VED",
      icon: "🪵",
      type: "negative",
      randomWeight: 42,
      randomWeightOverrides: [
        { permanentUpgradeId: "woodshed", randomWeight: 0 },
      ],
      randomAfterFirstCompletion: true,
      onlyInWinter: true,
      durationSeconds: 45,
      effectText: "Veden er for våt til å få fyr i peisen eller bålet.",
      effects: {
        fireplaceMultiplier: 0,
        campfireMultiplier: 0,
      },
      theme: {
        borderColor: "rgba(65, 108, 135, 0.44)",
        backgroundTop: "rgba(233, 244, 251, 0.99)",
        backgroundBottom: "rgba(183, 208, 223, 0.99)",
        iconTint: "rgba(206, 226, 238, 0.78)",
        textColor: "rgba(38, 75, 101, 0.97)",
        timerColor: "rgba(35, 78, 111, 0.96)",
        progressBackground: "rgba(48, 88, 117, 0.21)",
        progressStart: "rgba(58, 105, 139, 0.94)",
        progressEnd: "rgba(114, 162, 189, 0.96)",
        nightBorderColor: "rgba(135, 177, 203, 0.42)",
        nightBackgroundTop: "rgba(58, 83, 104, 0.98)",
        nightBackgroundBottom: "rgba(37, 54, 72, 0.98)",
      },
    },
    knockingAtNight: {
      title: "Merkelige bankelyder i natten",
      icon: "🚪",
      type: "negative",
      randomWeight: 3,
      onlyAtNight: true,
      onlyInWinter: true,
      minimumSecondsSinceNeighborVisit: 300,
      durationSeconds: 35,
      effectText: "Hele hytta holder pusten. All Kos står stille.",
      effects: {
        manualKosOnly: true,
        clickMultiplier: 0.15,
      },
      theme: {
        dark: true,
        borderColor: "#54576c",
        backgroundTop: "#242532",
        backgroundBottom: "#101118",
        iconTint: "#303142",
        textColor: "#dad9e7",
        timerColor: "#e4ddf3",
        progressBackground: "#49495f",
        progressStart: "#8d85b1",
        progressEnd: "#c5b5dc",
      },
    },
  } satisfies Record<string, GameEvent>,

  // ----- PERMANENT UPGRADES -----
  permanentUpgrades: {
    storeWindows: {
      cost: 18000,
      rainKosPerSecondBonusIncrease: 0.5,
    },

    waffleIron: {
      cost: 4000,
      unlockDelayAfterRainSeconds: 20,
    },

    screeningHedge: {
      cost: 9000,
    },

    windowCandles: {
      cost: 25000,
    },

    largeFireplace: {
      cost: 15000,
    },

    cocoa: {
      cost: 22000,
    },

    marshmallows: {
      cost: 150000,
      cocoaClickBonusMultiplier: 1.5,
    },

    troll: {
      cost: 500_000,
      unlockKos: 80_000,
      firstSnowDelaySeconds: 10,
    },

    binoculars: {
      cost: 40_000,
    },

    deckOfCards: {
      cost: 85_000,
    },

    book: {
      cost: 100_000,
      unlockDelayAfterFirstSnowSeconds: 420,
    },

    woolBlanket: {
      cost: 120_000,
      requiredBookcaseLevel: 6,
      bookcaseNightMultiplier: 2,
    },

    cuckooClock: {
      cost: 60_000,
      requiredBreakfastLevel: 3,
    },

    grillSausages: {
      cost: 650_000,
      campfireMultiplier: 2,
    },

    woodshed: {
      cost: 150_000,
      requiredWetWoodCompletions: 5,
    },
  },

  // ---- NORMAL UPGRADES -----
  upgrades: {
    fireplace: {
      baseMaxLevel: 10,
      largeFireplaceMaxLevel: 10,

      kosPerSecondByLevel: [
        1, 1, 1, 1, 1, 1, 2, 2, 2, 3,

        3, 4, 5, 6, 7, 8, 10, 12, 15, 18,
      ],

      levelCosts: [
        15, 25, 45, 80, 130, 210, 340, 550, 900, 1500,

        3500, 5000, 7200, 10500, 15500, 23000, 34000, 50000, 75000, 110000,
      ],
    },

    coffee: {
      baseMaxLevel: 10,
      cocoaMaxLevel: 10,

      clickBonusPerLevel: [
        1, 1, 1, 1, 2, 2, 2, 3, 3, 4,

        4, 4, 4, 5, 6, 7, 9, 10, 12, 15,
      ],

      levelCosts: [
        40, 90, 190, 240, 600, 1000, 2000, 3000, 4500, 6000,

        6500, 7500, 9000, 13000, 18500, 26500, 38000, 55000, 80000, 115000,
      ],
    },

    candle: {
      kosPerSecondPerLevel: 3,
      windowCandlesKosPerSecondByLevel: [6, 7, 8, 9, 10, 12, 14, 16, 18, 22],

      baseMaxLevel: 10,
      windowCandlesMaxLevel: 10,

      levelCosts: [
        90, 250, 400, 800, 1000, 1500, 2800, 4000, 6000, 10000,

        15000, 16000, 19000, 28000, 41000, 60000, 88000, 130000, 190000, 280000,
      ],

      windowCandlesNightBonusByLevel: [
        0.175, 0.2, 0.225, 0.25, 0.275, 0.3, 0.325, 0.35, 0.375, 0.4,
      ],
    },
    cabinHelper: {
      levelCosts: [400, 750, 1300, 2200, 3600, 4500, 6500, 10000, 16000, 35000],

      intervalMs: 2_000,

      clicksPerCycleByLevel: [0.8, 1.3, 1.9, 2.7, 3.7, 4.9, 6.3, 7.8, 9.4, 11.2],
      visualClicksPerCycleByLevel: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      visualDurationMs: 600,
    },
    waffle: {
      levelCosts: [
        700, 2500, 3000, 4500, 8000, 10500, 15000, 27000, 35000, 45000,
      ],

      minSpawnDelaySecondsByLevel: [
        240, 230, 220, 210, 200, 195, 190, 185, 180, 180,
      ],

      maxSpawnDelaySecondsByLevel: [
        600, 570, 540, 510, 480, 465, 450, 440, 430, 420,
      ],

      appearanceDelayMinSeconds: 5,
      appearanceDelayMaxSeconds: 10,

      visibleSeconds: 15,

      directKosReward: 500,

      kosPerSecondBonusDurationSeconds: 15,

      kosPerSecondBonusByLevel: [
        1, 1.15, 1.3, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3,
      ],

      clickBonusDuringEffectByLevel: [
        1, 1.15, 1.3, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3,
      ],

      helperFrenzyActualMultiplierByHelperLevel: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],

      helperFrenzyVisualExtraClicksByHelperLevel: [
        1, 2, 3, 4, 5, 6, 7, 8, 10, 12,
      ],

      xMinPercent: 28,
      xMaxPercent: 72,
      yMinPercent: 20,
      yMaxPercent: 62,
    },
    boardGames: {
      levelCosts: [
        12_000, 16_000, 22_000, 30_000, 50_000, 75_000, 110_000, 165_000,
        240_000, 350_000,
      ],
      kosPerSecondByLevel: [12, 14, 18, 24, 32, 45, 60, 80, 110, 150],
    },
    bookcase: {
      levelCosts: [
        15_000, 20_000, 28_000, 38_000, 52_000, 75_000, 105_000, 150_000,
        210_000, 300_000,
      ],
      kosPerSecondByLevel: [30, 36, 44, 55, 68, 84, 105, 130, 160, 200],
      nightMultiplier: 1.5,
    },
    breakfast: {
      levelCosts: [
        12_000, 16_000, 20_000, 28_000, 36_000, 60_000, 85_000, 115_000,
        160_000, 220_000,
      ],
      kosPerSecondByLevel: [21, 28, 35, 49, 63, 84, 105, 133, 175, 224],
      morningKosByLevel: [
        2_700, 3_600, 4_500, 6_300, 8_100, 10_800, 13_500, 17_100, 22_500,
        28_800,
      ],
      rewardDisplayDurationMs: 13_000,
      rewardFadeOutDurationMs: 700,
    },
    campfire: {
      levelCosts: [
        18_000, 24_000, 30_000, 36_000, 45_000, 70_000, 100_000, 145_000,
        200_000, 280_000,
      ],
      kosPerSecondByLevel: [42, 56, 70, 84, 105, 126, 161, 196, 245, 315],
    },
  },
} as const;
