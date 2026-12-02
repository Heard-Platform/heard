import enPostControls from "./locales/en/postControls.json";
import esPostControls from "./locales/es/postControls.json";
import enCardMaker from "./locales/en/cardMaker.json";
import esCardMaker from "./locales/es/cardMaker.json";
import enDeck from "./locales/en/deck.json";
import esDeck from "./locales/es/deck.json";
import enPickerCard from "./locales/en/pickerCard.json";
import esPickerCard from "./locales/es/pickerCard.json";

export const defaultNS = "common";

export const resources = {
  en: {
    postControls: enPostControls,
    cardMaker: enCardMaker,
    deck: enDeck,
    pickerCard: enPickerCard,
  },
  es: {
    postControls: esPostControls,
    cardMaker: esCardMaker,
    deck: esDeck,
    pickerCard: esPickerCard,
  },
} as const;
