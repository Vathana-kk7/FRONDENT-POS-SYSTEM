import { Barcode, Bell, Printer, Trash2, Volume2 } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useTranslation } from "../../../utils/i18n";
import { showToast } from "../../../utils/toast";
import {
  downloadOfflineKhmerVoice,
  hasOfflineKhmerVoice,
} from "../../../utils/khmerTts";

function ApplicationSettings({ settings, toggleSetting, Toggle }) {
  const t = useTranslation();
  const [khmerVoiceReady, setKhmerVoiceReady] = useState(false);
  const [isCheckingKhmerVoice, setIsCheckingKhmerVoice] = useState(true);
  const [isDownloadingKhmerVoice, setIsDownloadingKhmerVoice] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);

  useEffect(() => {
    let active = true;
    hasOfflineKhmerVoice()
      .then((ready) => {
        if (active) setKhmerVoiceReady(ready);
      })
      .catch((error) => {
        console.error("Could not check for the offline Khmer voice:", error);
        if (active) showToast("Could not check offline Khmer voice storage.", "error");
      })
      .finally(() => {
        if (active) setIsCheckingKhmerVoice(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleKhmerVoiceDownload() {
    setIsDownloadingKhmerVoice(true);
    setDownloadProgress(0);
    try {
      await downloadOfflineKhmerVoice((loaded, total) => {
        setDownloadProgress(Math.min(100, Math.floor((loaded / total) * 100)));
      });
      setKhmerVoiceReady(true);
      showToast("Khmer voice is ready for offline use.", "success");
    } catch (error) {
      console.error("Could not download the offline Khmer voice:", error);
      showToast("Could not download the Khmer voice. Check your connection and storage.", "error");
    } finally {
      setIsDownloadingKhmerVoice(false);
    }
  }

  const SettingRow = ({
    icon: Icon,
    title,
    description,
    enabled,
    setting,
  }) => {
    return (
      <div className="flex items-center justify-between border-b border-gray-100 py-3 last:border-b-0">
        <div className="flex items-center gap-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-50 text-purple-700">
            <Icon size={19} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-800">
              {t(title)}
            </h3>

            <p className="text-xs text-gray-400">
              {t(description)}
            </p>
          </div>
        </div>

        <Toggle
          enabled={enabled}
          onClick={() => toggleSetting(setting)}
        />
      </div>
    );
  };

  return (
    <div>
      <div className="rounded-lg border border-gray-200 bg-white p-5">
        <h2 className="mb-4 text-base font-bold text-gray-900">
          {t("Application Settings")}
        </h2>

        <SettingRow
          icon={Barcode}
          title="Enable Product Search by Barcode"
          description="Search products by scanning barcode"
          enabled={settings.barcode}
          setting="barcode"
        />

        <SettingRow
          icon={Bell}
          title="Enable Low Stock Alert"
          description="Get notified when stock is low"
          enabled={settings.lowStock}
          setting="lowStock"
        />

        <SettingRow
          icon={Volume2}
          title="Enable Sale Sound"
          description="Download an offline Khmer voice for this device"
          enabled={settings.saleSound}
          setting="saleSound"
        />

        <div className="border-b border-gray-100 py-3 last:border-b-0">
          <p className="ml-[52px] text-xs text-gray-500">
            {t("Download the 110 MB voice model; speech runs locally afterward.")}
          </p>
          <div className="ml-[52px] mt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleKhmerVoiceDownload}
              disabled={isCheckingKhmerVoice || isDownloadingKhmerVoice || khmerVoiceReady}
              className="rounded-md bg-purple-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-purple-800 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {isCheckingKhmerVoice
                ? t("Checking Khmer voice...")
                : isDownloadingKhmerVoice
                  ? `${t("Downloading Khmer voice...")} ${downloadProgress}%`
                  : khmerVoiceReady
                    ? t("Khmer voice ready for offline use")
                    : t("Download Khmer voice (110 MB)")}
            </button>
            <a
              href="https://huggingface.co/sengtha/khmer-tts-female-v2"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-purple-700 underline"
            >
              {t("Khmer TTS by Sengtha, trained on DDD-Cambodia · CC BY-SA 4.0")}
            </a>
          </div>
        </div>

        <SettingRow
          icon={Printer}
          title="Auto Print Receipt"
          description="Automatically print receipt after sale"
          enabled={settings.autoPrint}
          setting="autoPrint"
        />

        <SettingRow
          icon={Trash2}
          title="Confirm Before Deleting"
          description="Show confirmation before deleting records"
          enabled={settings.confirmDelete}
          setting="confirmDelete"
        />
      </div>
    </div>
  );
}

export default ApplicationSettings;