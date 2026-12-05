import type { Upgrade } from "../types/game";
import { GAME_BALANCE } from "./gameBalance";

import peisIcon from "../assets/icons/peis.png";
import kaffeIcon from "../assets/icons/kaffe.png";
import stearinlysIcon from "../assets/icons/stearinlys.png";
import vindulysIcon from "../assets/icons/vindulys.png";
import hyttehjelperIcon from "../assets/icons/hyttehjelper.png";
import storPeisIcon from "../assets/icons/storpeis.png";
import kakaoIcon from "../assets/icons/kakao.png";
import boardGamesIcon from "../act2/Brettspill.png";
import breakfastIcon from "../act2/frokosttallerken2.png";
import campfireIcon from "../act2/bål.png";
import bookcaseIcon from "../act2/bokhylle.png";

export const startingUpgrades: Upgrade[] = [
  {
    id: "fireplace",
    name: "Peis",
    icon: "🔥",
    iconSrc: peisIcon,
    level: 0,
    effectText: "Gir Kos/sek.",
    flavorText: "Litt ved i peisen gjør snart den kalde hytta god og varm.",
    nextCost: GAME_BALANCE.upgrades.fireplace.levelCosts[0],
    maxLevel: GAME_BALANCE.upgrades.fireplace.baseMaxLevel,
    unlockStage: "start",
    evolution: {
      permanentUpgradeId: "largeFireplace",
      name: "Stor peis",
      icon: "♨️",
      iconSrc: storPeisIcon,
      effectText: "Gir mer Kos/sek og gjør 'Knitrende peiskos' hendelse bedre.",
      flavorText: "En stor, knitrende peis som sprer varme til hele hytta.",
      firstLevelEventId: "cracklingBirchwood",
      maxLevel: GAME_BALANCE.upgrades.fireplace.largeFireplaceMaxLevel,
      levelOffset: GAME_BALANCE.upgrades.fireplace.baseMaxLevel,
      unlockNextCost:
        GAME_BALANCE.upgrades.fireplace.levelCosts[
          GAME_BALANCE.upgrades.fireplace.baseMaxLevel
        ],
    },
  },
  {
    id: "coffee",
    name: "Kaffe",
    icon: "☕",
    iconSrc: kaffeIcon,
    level: 0,
    effectText: "Øker Kos per klikk.",
    flavorText:
      "En kopp nytraktet kaffe er den perfekte starten på en rolig hyttemorgen.",
    nextCost: GAME_BALANCE.upgrades.coffee.levelCosts[0],
    maxLevel: GAME_BALANCE.upgrades.coffee.baseMaxLevel,
    unlockStage: "afterCabinWarm",
    evolution: {
      permanentUpgradeId: "cocoa",
      name: "Kakao",
      icon: "🍫",
      iconSrc: kakaoIcon,
      effectText: "Øker Kos per klikk.",
      flavorText: "En kopp varm kakao varmer godt etter en lang dag ute.",
      maxLevel: GAME_BALANCE.upgrades.coffee.cocoaMaxLevel,
      levelOffset: GAME_BALANCE.upgrades.coffee.baseMaxLevel,
      unlockNextCost:
        GAME_BALANCE.upgrades.coffee.levelCosts[
          GAME_BALANCE.upgrades.coffee.baseMaxLevel
        ],
    },
  },
  {
    id: "candle",
    name: "Stearinlys",
    icon: "🕯️",
    iconSrc: stearinlysIcon,
    level: 0,
    effectText: "Gir mer Kos/sek.",
    flavorText: "Med levende lys blir hytta lunere og enda koseligere.",
    nextCost: GAME_BALANCE.upgrades.candle.levelCosts[0],
    maxLevel: 10,
    unlockStage: "afterCabinWarm",
    evolution: {
      permanentUpgradeId: "windowCandles",
      name: "Vinduslys",
      icon: "🌙🕯️",
      iconSrc: vindulysIcon,
      effectText: "Gir mer Kos/sek og øker nattbonusen.",
      flavorText:
        "Når mørket senker seg, skaper lysene i vinduene en lun og trygg stemning.",
      maxLevel: GAME_BALANCE.upgrades.candle.windowCandlesMaxLevel,
      levelOffset: GAME_BALANCE.upgrades.candle.baseMaxLevel,
      unlockNextCost:
        GAME_BALANCE.upgrades.candle.levelCosts[
          GAME_BALANCE.upgrades.candle.baseMaxLevel
        ],
    },
  },
  {
    id: "cabinHelper",
    name: "Hyttehjelper",
    icon: "🧍‍♂️",
    iconSrc: hyttehjelperIcon,
    level: 0,
    effectText: "Klikker automatisk på hytta.",
    flavorText: "En god venn som aldri drar på hyttetur uten verktøykassa.",
    nextCost: GAME_BALANCE.upgrades.cabinHelper.levelCosts[0],
    maxLevel: 10,
    unlockStage: "afterCabinWarm",
    requiredUpgradeLevel: {
      upgradeId: "coffee",
      level: 5,
    },
  },

  {
    id: "waffle",
    name: "Vaffel",
    icon: "🧇",
    level: 0,
    effectText: "Vafler dukker opp oftere og gir mer Kos. Den første kommer på nivå 1.",
    flavorText:
      "Duften av nystekte vafler er et sikkert tegn på ekte hyttekos.",
    nextCost: GAME_BALANCE.upgrades.waffle.levelCosts[0],
    maxLevel: 10,
    unlockStage: "afterCabinWarm",
    requiredPermanentUpgradeId: "waffleIron",
  },
  {
    id: "boardGames",
    name: "Brettspill",
    icon: "🎲",
    iconSrc: boardGamesIcon,
    level: 0,
    effectText: "Gir mer Kos/sek.",
    flavorText:
      "Med et brettspill på bordet blir man gjerne sittende litt lenger.",
    nextCost: GAME_BALANCE.upgrades.boardGames.levelCosts[0],
    maxLevel: GAME_BALANCE.upgrades.boardGames.levelCosts.length,
    unlockStage: "afterFirstSnow",
    requiredPermanentUpgradeId: "deckOfCards",
  },
  {
    id: "breakfast",
    name: "Hyttefrokost",
    icon: "🍳",
    iconSrc: breakfastIcon,
    level: 0,
    effectText: "Gir mer Kos/sek og ekstra Kos når dagen begynner.",
    flavorText:
      "En god frokost med alt som hører til, og ingen grunn til å skynde seg.",
    nextCost: GAME_BALANCE.upgrades.breakfast.levelCosts[0],
    maxLevel: GAME_BALANCE.upgrades.breakfast.levelCosts.length,
    unlockStage: "afterFirstSnow",
  },
  {
    id: "campfire",
    name: "Bålkos",
    icon: "🔥",
    iconSrc: campfireIcon,
    level: 0,
    effectText: "Gir mer Kos/sek.",
    flavorText:
      "Et knitrende bål gjør det godt å sitte ute, selv i vinterkulda.",
    nextCost: GAME_BALANCE.upgrades.campfire.levelCosts[0],
    maxLevel: GAME_BALANCE.upgrades.campfire.levelCosts.length,
    unlockStage: "afterFirstSnow",
  },
  {
    id: "bookcase",
    name: "Bokhylla",
    icon: "📚",
    iconSrc: bookcaseIcon,
    level: 0,
    effectText: "Gir Kos/sek, med ekstra Kos fra Bokhylla om natten.",
    flavorText:
      "Med bøker, blader og tegneserier i hyllene er det lett å glemme både tid og sted.",
    nextCost: GAME_BALANCE.upgrades.bookcase.levelCosts[0],
    maxLevel: GAME_BALANCE.upgrades.bookcase.levelCosts.length,
    unlockStage: "afterFirstSnow",
    requiredPermanentUpgradeId: "book",
  },
];
