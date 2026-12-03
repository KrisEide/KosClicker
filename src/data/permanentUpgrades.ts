import type { PermanentUpgrade } from "../types/game";
import storeVinduerIcon from "../assets/icons/store-vinduer.png";
import vaffelJernIcon from "../assets/icons/vaffeljern.png";
import storPeisIcon from "../assets/icons/storpeis.png";
import hekkIcon from "../assets/icons/hekk.png";
import kakaoIcon from "../assets/icons/kakao.png";
import vindulysIcon from "../assets/icons/vindulys.png";
import trollIcon from "../assets/icons/troll.png";
import kikkertIcon from "../assets/icons/kikkert.png";
import kortstokkIcon from "../act2/kortstokk.png";
import bookIcon from "../act2/bok.png";
import woolBlanketIcon from "../act2/ullpledd.png";
import cuckooClockIcon from "../act2/gjøkur.png";
import grillSausagesIcon from "../act2/grillpolse.png";

import { GAME_BALANCE } from "./gameBalance";

export const permanentUpgrades: PermanentUpgrade[] = [
  {
    id: "storeWindows",
    name: "Store vinduer",
    traitLabel: "Vinduer",
    icon: "🪟",
    iconSrc: storeVinduerIcon,
    cost: GAME_BALANCE.permanentUpgrades.storeWindows.cost,
    effectText: "'Regn ute' bonus går fra +50% til +100% Kos/sek.",
    flavorText: "Jo større vinduer, jo mer kos blir det av dårlig vær.",
    isOwned: false,
    requiredCompletedEventId: "rain",
  },

  {
    id: "waffleIron",
    name: "Vaffeljern",
    traitLabel: "Vaffel",
    icon: "🧇",
    iconSrc: vaffelJernIcon,
    cost: GAME_BALANCE.permanentUpgrades.waffleIron.cost,
    effectText: "Låser opp Vaffel i Oppgraderinger.",
    flavorText: "Ingenting sier hyttekos som lukten av nystekte vafler.",
    isOwned: false,
    requiredCompletedEventId: "rain",
    unlockDelayAfterCompletedEventSeconds:
      GAME_BALANCE.permanentUpgrades.waffleIron.unlockDelayAfterRainSeconds,
  },

  {
    id: "screeningHedge",
    name: "hekk",
    traitLabel: "Hekk",
    icon: "🌿",
    iconSrc: hekkIcon,
    cost: GAME_BALANCE.permanentUpgrades.screeningHedge.cost,
    effectText: "Naboen får ikke øye på deg like ofte.",
    flavorText: "Du er ikke interessert i å diskutere vedpriser med naboen.",
    isOwned: false,
    requiredCompletedEventId: "neighborSmallTalk",
  },

  {
    id: "binoculars",
    name: "Kikkert",
    traitLabel: "Kikkert",
    icon: "🔭",
    iconSrc: kikkertIcon,
    cost: GAME_BALANCE.permanentUpgrades.binoculars.cost,
    effectText:
      "'Elg utenfor hytta' gir +200% Kos/sek og varer 20 sekunder lenger.",
    flavorText: "Med kikkert kan du nyte synet litt lenger.",
    isOwned: false,
    requiredCompletedEventId: "moose",
  },

  {
    id: "windowCandles",
    name: "Vinduslys",
    traitLabel: "Vinduslys",
    icon: "🌙",
    iconSrc: vindulysIcon,
    cost: GAME_BALANCE.permanentUpgrades.windowCandles.cost,
    effectText: "Oppgraderer stearinlys og gjør nattbonusen sterkere.",
    flavorText: "Et lite lys i vinduet gjør mørket utenfor hyggeligere.",
    isOwned: false,
    requiredUpgradeLevel: {
      upgradeId: "candle",
      level: 10,
    },
    unlocksUpgradeEvolutionId: "candle",
  },

  {
    id: "largeFireplace",
    name: "Stor peis",
    traitLabel: "Peis",
    icon: "♨️",
    iconSrc: storPeisIcon,
    cost: GAME_BALANCE.permanentUpgrades.largeFireplace.cost,
    effectText:
      "Peis blir til Stor peis og låser opp hendelsen 'Knitrende peiskos'",
    flavorText: "Det er plass til mer ved. Mye mer ved.",
    isOwned: false,
    requiredUpgradeLevel: {
      upgradeId: "fireplace",
      level: 10,
    },
    unlocksUpgradeEvolutionId: "fireplace",
    unlocksEventId: "cracklingBirchwood",
  },
  {
    id: "cocoa",
    name: "Kakao",
    traitLabel: "Kakao",
    icon: "🍫",
    iconSrc: kakaoIcon,
    cost: GAME_BALANCE.permanentUpgrades.cocoa.cost,
    effectText: "Kaffe blir til Kakao og kan oppgraderes videre.",
    flavorText: "Varm kakao gjør hytta enda lunere.",
    isOwned: false,
    requiredUpgradeLevel: {
      upgradeId: "coffee",
      level: 10,
    },
    unlocksUpgradeEvolutionId: "coffee",
  },
  {
    id: "marshmallows",
    name: "Marshmallows",
    icon: "☁️",
    cost: GAME_BALANCE.permanentUpgrades.marshmallows.cost,
    effectText: "Marshmallows gjør Kakaoens klikkbonus 50% sterkere.",
    flavorText: "Kakaoen er endelig komplett.",
    isOwned: false,
    requiredUpgradeLevel: {
      upgradeId: "coffee",
      level: 20,
    },
  },
  {
    id: "troll",
    name: "Trollfigur",
    traitLabel: "Troll",
    icon: "🧌",
    iconSrc: trollIcon,
    cost: GAME_BALANCE.permanentUpgrades.troll.cost,
    effectText: "En gammel trollfigur av ukjent opphav.",
    isOwned: false,
    requiredKosReached: GAME_BALANCE.permanentUpgrades.troll.unlockKos,
  },
  {
    id: "deckOfCards",
    name: "Kortstokk",
    icon: "🃏",
    iconSrc: kortstokkIcon,
    cost: GAME_BALANCE.permanentUpgrades.deckOfCards.cost,
    effectText: "Låser opp Brettspill i Oppgraderinger.",
    flavorText: "En slitt kortstokk som har vært med på mange hyttekvelder.",
    isOwned: false,
    requiredCompletedEventId: "firstSnow",
  },
  {
    id: "grillSausages",
    name: "Grillpølser",
    icon: "🌭",
    iconSrc: grillSausagesIcon,
    cost: GAME_BALANCE.permanentUpgrades.grillSausages.cost,
    effectText: "Dobler Kos/sek fra Bålkos.",
    flavorText: "Pølser grillet over åpen ild smaker alltid litt bedre.",
    isOwned: false,
    requiredUpgradeLevel: {
      upgradeId: "campfire",
      level: GAME_BALANCE.upgrades.campfire.levelCosts.length,
    },
  },
  {
    id: "book",
    name: "Bok",
    icon: "📖",
    iconSrc: bookIcon,
    cost: GAME_BALANCE.permanentUpgrades.book.cost,
    effectText: "Låser opp Bokhylla.",
    isOwned: false,
    requiredCompletedEventId: "firstSnow",
    unlockDelayAfterCompletedEventSeconds:
      GAME_BALANCE.permanentUpgrades.book.unlockDelayAfterFirstSnowSeconds,
  },
  {
    id: "woolBlanket",
    name: "Ullpledd",
    icon: "🧶",
    iconSrc: woolBlanketIcon,
    cost: GAME_BALANCE.permanentUpgrades.woolBlanket.cost,
    effectText: "Bokhyllas nattbonus øker fra +50 % til +100 %.",
    isOwned: false,
    requiredUpgradeLevel: {
      upgradeId: "bookcase",
      level: GAME_BALANCE.permanentUpgrades.woolBlanket.requiredBookcaseLevel,
    },
  },
  {
    id: "cuckooClock",
    name: "Gjøkur",
    icon: "🕰️",
    iconSrc: cuckooClockIcon,
    cost: GAME_BALANCE.permanentUpgrades.cuckooClock.cost,
    effectText: "Viser hvor langt døgnet har kommet.",
    flavorText: "Et gammelt gjøkur i tre som minner om at tiden også går på hytta.",
    isOwned: false,
    requiredUpgradeLevel: {
      upgradeId: "breakfast",
      level: GAME_BALANCE.permanentUpgrades.cuckooClock.requiredBreakfastLevel,
    },
  },
  {
    id: "woodshed",
    name: "Vedskjul",
    icon: "🛖",
    cost: GAME_BALANCE.permanentUpgrades.woodshed.cost,
    effectText: "Holder veden tørr og hindrer Våt ved.",
    isOwned: false,
  },
];
