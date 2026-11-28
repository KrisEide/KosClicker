type NeighborConversation = {
  opening: string;
  followUp: string;
};

export const firstNeighborConversation: NeighborConversation = {
  opening:
    "Jasså, du har kommet deg på hytta! Jeg så bilen din og tenkte jeg skulle stikke innom.",
  followUp:
    "Har jeg fortalt deg om den gangen jeg skulle bygge terrasse? Nei? Da skal du høre!",
};

export const repeatNeighborConversations: readonly NeighborConversation[] = [
  {
    opening: "Har du to minutter?",
    followUp: "Det er en ganske lang historie, egentlig.",
  },
  {
    opening: "Jeg tenkte å stikke innom en liten tur.",
    followUp: "Hvor lenge skal du være her? Hele uka? Perfekt!",
  },
  {
    opening: "Jeg har begynt å følge med på politikk.",
    followUp: "Problemet med Norge er egentlig ganske enkelt ...",
  },
  {
    opening: "Jeg tok med hunden min!",
    followUp: "Han pleier ikke å tisse inne.",
  },
  {
    opening: "Jeg har faktisk bygget hytta mi selv.",
    followUp: "Jeg ser en del ting du kunne gjort annerledes her.",
  },
  {
    opening: "Jeg er egentlig veldig glad i stillhet.",
    followUp: "Men nok om det. Tilbake til varmepumpa mi.",
  },
  {
    opening: "Neimen, sitter du her og koser deg igjen?",
    followUp: "Jeg har forresten noen bilder av det nye sikringsskapet mitt.",
  },
  {
    opening: "Jeg tenkte jeg skulle holde deg litt med selskap.",
    followUp: "Kona mente jeg burde la deg være i fred. Hun er så rar.",
  },
  {
    opening: "Du, jeg har kjøpt meg ny tilhenger!",
    followUp: "Det ble en 750-kilos med tipp. Nå skal du høre hvorfor.",
  },
  {
    opening: "Jeg kommer vel ikke på et dårlig tidspunkt?",
    followUp: "Du gjesper så fælt. Sovet dårlig?",
  },
  {
    opening: "Jeg tok med meg en kaffekopp i dag.",
    followUp: "Du har vel noe attåt kaffen også?",
  },
  {
    opening: "Jeg så du satt ute, så da kom jeg.",
    followUp: "Du trenger ikke rydde bort boka. Jeg blir ikke så lenge.",
  },
  {
    opening: "Jeg har tenkt litt på den terrassen din.",
    followUp: "Hadde det vært opp til meg, ville jeg revet hele greia.",
  },
  {
    opening: "Nå skal du få høre noe interessant!",
    followUp: "Nei, vent. Det var kanskje i 2003, ikke 2004.",
  },
];
