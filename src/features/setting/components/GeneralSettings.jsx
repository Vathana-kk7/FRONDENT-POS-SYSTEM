import { ChevronDown } from 'lucide-react'
import { useGeneralSettings } from "../../../context/GeneralSettingsContext";
import { useTranslation } from "../../../utils/i18n";

function GeneralSettings() {
  const t = useTranslation();
  const {
    storeName,
    currency,
    dateFormat,
    timeFormat,
    language,
    timezone,
    updateSetting,
  } = useGeneralSettings();

  return (
    <div>
      <div className="rounded-lg border border-gray-200 bg-white p-5">

        <h2 className="mb-5 text-base font-bold text-gray-900">
          {t("General Settings")}
        </h2>

        <div className="mb-4">
          <label htmlFor="settings-store-name" className="mb-2 block text-xs font-semibold">
            {t("Store Name")}
          </label>
          <input
            id="settings-store-name"
            type="text"
            value={storeName}
            onChange={(event) => updateSetting("storeName", event.target.value)}
            className="h-10 w-full rounded-md border border-gray-200 px-3 text-sm outline-none transition-all focus:border-purple-500"
          />
        </div>

        <div className="mb-4">
          <label htmlFor="settings-currency" className="mb-2 block text-xs font-semibold">
            {t("Currency")}
          </label>
          <div className="relative">
            <select
              id="settings-currency"
              value={currency}
              onChange={(event) => updateSetting("currency", event.target.value)}
              className="h-10 w-full appearance-none rounded-md border border-gray-200 bg-white px-3 text-sm outline-none focus:border-purple-500"
            >
              <option value="USD">USD - US Dollar</option>
              <option value="KHR">KHR - Cambodian Riel</option>
              <option value="EUR">EUR - Euro</option>
            </select>
            <ChevronDown size={16} className="pointer-events-none absolute right-3 top-3 text-gray-500" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label htmlFor="settings-date-format" className="text-xs font-semibold">
            {t("Date Format")}
            <select
              id="settings-date-format"
              value={dateFormat}
              onChange={(event) => updateSetting("dateFormat", event.target.value)}
              className="mt-2 h-10 w-full rounded-md border border-gray-200 bg-white px-3 text-sm font-normal outline-none focus:border-purple-500"
            >
              <option value="weekday">May 28, 2024 (Wed)</option>
              <option value="dd/MM/yyyy">DD/MM/YYYY</option>
              <option value="MM/dd/yyyy">MM/DD/YYYY</option>
              <option value="yyyy-MM-dd">YYYY-MM-DD</option>
            </select>
          </label>

          <label htmlFor="settings-time-format" className="text-xs font-semibold">
            {t("Time Format")}
            <select
              id="settings-time-format"
              value={timeFormat}
              onChange={(event) => updateSetting("timeFormat", event.target.value)}
              className="mt-2 h-10 w-full rounded-md border border-gray-200 bg-white px-3 text-sm font-normal outline-none focus:border-purple-500"
            >
              <option value="12h">12 Hour (02:30 PM)</option>
              <option value="24h">24 Hour (14:30)</option>
            </select>
          </label>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label htmlFor="settings-language" className="text-xs font-semibold">
            {t("Language")}
            <select
              id="settings-language"
              value={language}
              onChange={(event) => updateSetting("language", event.target.value)}
              className="mt-2 h-10 w-full rounded-md border border-gray-200 bg-white px-3 text-sm font-normal outline-none focus:border-purple-500"
            >
              <option value="en">English</option>
              <option value="km">Khmer</option>
            </select>
          </label>

          <label htmlFor="settings-timezone" className="text-xs font-semibold">
            {t("Timezone")}
            <select
              id="settings-timezone"
              value={timezone}
              onChange={(event) => updateSetting("timezone", event.target.value)}
              className="mt-2 h-10 w-full rounded-md border border-gray-200 bg-white px-3 text-sm font-normal outline-none focus:border-purple-500"
            >
              <option value="Asia/Phnom_Penh">(UTC+07:00) Phnom Penh</option>
              <option value="Asia/Bangkok">(UTC+07:00) Bangkok</option>
              <option value="UTC">(UTC+00:00) Coordinated Universal Time</option>
            </select>
          </label>
        </div>
      </div>
    </div>
  );
}

export default GeneralSettings