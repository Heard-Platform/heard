import enPostControls from "./locales/en/postControls.json";
import esPostControls from "./locales/es/postControls.json";
import enCardMaker from "./locales/en/cardMaker.json";
import esCardMaker from "./locales/es/cardMaker.json";

export const defaultNS = "common";

export const resources = {
  en: { postControls: enPostControls, cardMaker: enCardMaker },
  es: { postControls: esPostControls, cardMaker: esCardMaker },
} as const;
