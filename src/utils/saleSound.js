import { prepareKhmerAudioPlayback, speakKhmerText } from "./khmerTts";

const APPLICATION_SETTINGS_KEY = "pos-application-settings";

function isSaleSoundEnabled() {
  let saved;
  try {
    saved = window.localStorage.getItem(APPLICATION_SETTINGS_KEY);
  } catch (error) {
    console.error("Could not read sale sound setting:", error);
    return false;
  }

  if (!saved) return true;

  let settings;
  try {
    settings = JSON.parse(saved);
  } catch (error) {
    if (error instanceof SyntaxError) {
      console.error("Sale sound settings contain invalid JSON:", error);
      return false;
    }
    throw error;
  }

  if (!settings || typeof settings !== "object" || Array.isArray(settings)) {
    console.error("Sale sound settings have an invalid format.");
    return false;
  }

  return typeof settings.saleSound === "boolean" ? settings.saleSound : true;
}

export function buildSaleAnnouncement() {
  return "ការលក់បានជោគជ័យ";
}

export function prepareSaleAnnouncementPlayback() {
  if (!isSaleSoundEnabled()) return false;
  return prepareKhmerAudioPlayback();
}

export async function playSaleAnnouncement() {
  if (!isSaleSoundEnabled()) return "disabled";

  try {
    return await speakKhmerText(buildSaleAnnouncement());
  } catch (error) {
    console.error("Could not play Khmer sale announcement:", error);
    return "failed";
  }
}
