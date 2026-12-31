import enPostControls from "./locales/en/postControls.json";
import esPostControls from "./locales/es/postControls.json";
import enPostEndDate from "./locales/en/postEndDate.json";
import esPostEndDate from "./locales/es/postEndDate.json";
import enPostHeader from "./locales/en/postHeader.json";
import esPostHeader from "./locales/es/postHeader.json";
import enPostOptions from "./locales/en/postOptions.json";
import esPostOptions from "./locales/es/postOptions.json";
import enDemographicQuestions from "./locales/en/demographicQuestions.json";
import esDemographicQuestions from "./locales/es/demographicQuestions.json";
import enCardMaker from "./locales/en/cardMaker.json";
import esCardMaker from "./locales/es/cardMaker.json";
import enCardDeckCreation from "./locales/en/cardDeckCreation.json";
import esCardDeckCreation from "./locales/es/cardDeckCreation.json";
import enCoverPicker from "./locales/en/coverPicker.json";
import esCoverPicker from "./locales/es/coverPicker.json";
import enDeck from "./locales/en/deck.json";
import esDeck from "./locales/es/deck.json";
import enDescriptionField from "./locales/en/descriptionField.json";
import esDescriptionField from "./locales/es/descriptionField.json";
import enPickerCard from "./locales/en/pickerCard.json";
import esPickerCard from "./locales/es/pickerCard.json";
import enStatementCard from "./locales/en/statementCard.json";
import esStatementCard from "./locales/es/statementCard.json";
import enDisplay from "./locales/en/display.json";
import esDisplay from "./locales/es/display.json";
import enEventReport from "./locales/en/eventReport.json";
import esEventReport from "./locales/es/eventReport.json";
import enCommunityNoun from "./locales/en/communityNoun.json";
import esCommunityNoun from "./locales/es/communityNoun.json";
import enCreatePostSheet from "./locales/en/createPostSheet.json";
import esCreatePostSheet from "./locales/es/createPostSheet.json";
import enCommunityPicker from "./locales/en/communityPicker.json";
import esCommunityPicker from "./locales/es/communityPicker.json";
import enCommunitySettings from "./locales/en/communitySettings.json";
import esCommunitySettings from "./locales/es/communitySettings.json";
import enCreateCommunity from "./locales/en/createCommunity.json";
import esCreateCommunity from "./locales/es/createCommunity.json";

export const defaultNS = "common";

export const resources = {
  en: {
    postControls: enPostControls,
    postEndDate: enPostEndDate,
    postHeader: enPostHeader,
    postOptions: enPostOptions,
    demographicQuestions: enDemographicQuestions,
    cardMaker: enCardMaker,
    createPostSheet: enCreatePostSheet,
    cardDeckCreation: enCardDeckCreation,
    communityNoun: enCommunityNoun,
    communityPicker: enCommunityPicker,
    communitySettings: enCommunitySettings,
    coverPicker: enCoverPicker,
    createCommunity: enCreateCommunity,
    deck: enDeck,
    descriptionField: enDescriptionField,
    pickerCard: enPickerCard,
    statementCard: enStatementCard,
    display: enDisplay,
    eventReport: enEventReport,
  },
  es: {
    postControls: esPostControls,
    postEndDate: esPostEndDate,
    postHeader: esPostHeader,
    postOptions: esPostOptions,
    demographicQuestions: esDemographicQuestions,
    cardMaker: esCardMaker,
    createPostSheet: esCreatePostSheet,
    cardDeckCreation: esCardDeckCreation,
    communityNoun: esCommunityNoun,
    communityPicker: esCommunityPicker,
    communitySettings: esCommunitySettings,
    coverPicker: esCoverPicker,
    createCommunity: esCreateCommunity,
    deck: esDeck,
    descriptionField: esDescriptionField,
    pickerCard: esPickerCard,
    statementCard: esStatementCard,
    display: esDisplay,
    eventReport: esEventReport,
  },
} as const;
