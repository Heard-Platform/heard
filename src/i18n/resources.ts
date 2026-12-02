import enPostControls from "./locales/en/postControls.json";
import esPostControls from "./locales/es/postControls.json";
import enCardMaker from "./locales/en/cardMaker.json";
import esCardMaker from "./locales/es/cardMaker.json";
import enDeck from "./locales/en/deck.json";
import esDeck from "./locales/es/deck.json";
import enPickerCard from "./locales/en/pickerCard.json";
import esPickerCard from "./locales/es/pickerCard.json";
import enStatementCard from "./locales/en/statementCard.json";
import esStatementCard from "./locales/es/statementCard.json";
import enDisplay from "./locales/en/display.json";
import esDisplay from "./locales/es/display.json";

export const defaultNS = "common";

export const resources = {
  en: {
    postControls: enPostControls,
    cardMaker: enCardMaker,
    deck: enDeck,
    pickerCard: enPickerCard,
    statementCard: enStatementCard,
    display: enDisplay,
  },
  es: {
    postControls: esPostControls,
    cardMaker: esCardMaker,
    deck: esDeck,
    pickerCard: esPickerCard,
    statementCard: esStatementCard,
    display: esDisplay,
  },
} as const;
