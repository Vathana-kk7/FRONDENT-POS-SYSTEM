import React, { useState } from "react";
import CustomLabelChart from "./CustomLabelChart";// កែ path តាមគម្រោងអ្នក
import useSaleOverviewData from "../hook/useSaleOverviewData";

const MONTH_OPTIONS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function SaleCart({ dateFrom = "", dateTo = "" }) {
  const now = new Date();
  const [mode, setMode] = useState("monthly"); // "monthly" | "daily"
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());

  const { xLabels, pData, hasSales, isLoading, isError } = useSaleOverviewData({
    mode,
    year: selectedYear,
    month: selectedMonth,
    dateFrom,
    dateTo,
  });

  return (
    <div className="border border-gray-200 rounded-lg p-5 shadow-lg bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h1 className="font-medium text-gray-800">Sale Overview</h1>

        <div className="flex items-center gap-2">
          {mode === "daily" && (
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="text-xs border border-gray-300 rounded px-2 py-1 bg-white text-gray-700"
            >
              {MONTH_OPTIONS.map((m, idx) => (
                <option key={m} value={idx}>
                  {m} {selectedYear}
                </option>
              ))}
            </select>
          )}

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="text-xs border border-gray-300 rounded px-2 py-1 bg-white text-gray-700"
          >
            <option value={now.getFullYear()}>{now.getFullYear()}</option>
            <option value={now.getFullYear() - 1}>{now.getFullYear() - 1}</option>
          </select>

          <div className="inline-flex rounded-md border border-gray-200 p-0.5 bg-gray-50 text-xs">
            <button
              type="button"
              onClick={() => setMode("monthly")}
              className={`px-2.5 py-1 rounded transition ${
                mode === "monthly"
                  ? "bg-white text-blue-600 font-medium shadow-xs"
                  : "text-gray-600 hover:text-gray-800"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setMode("daily")}
              className={`px-2.5 py-1 rounded transition ${
                mode === "daily"
                  ? "bg-white text-blue-600 font-medium shadow-xs"
                  : "text-gray-600 hover:text-gray-800"
              }`}
            >
              Daily
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="h-[300px] w-full bg-gray-100 animate-pulse rounded-md" />
      ) : isError ? (
        <div className="h-[300px] w-full flex items-center justify-center text-sm text-red-500 bg-red-50/50 rounded-md">
          មិនអាចទាញទិន្នន័យការលក់បានទេ។ សូមព្យាយាមម្តងទៀត។
        </div>
      ) : (
        <>
          <CustomLabelChart
            xLabels={xLabels}
            pData={pData}
            seriesLabel="Total Sales ($)"
          />
          {!hasSales && (
            <p className="text-xs text-gray-400 text-center mt-2">
              {mode === "daily"
                ? `មិនទាន់មានទិន្នន័យការលក់សម្រាប់ខែ ${MONTH_OPTIONS[selectedMonth]} ${selectedYear} នៅឡើយទេ។`
                : `មិនទាន់មានទិន្នន័យការលក់សម្រាប់ឆ្នាំ ${selectedYear} នៅឡើយទេ។`}
            </p>
          )}
        </>
      )}
    </div>
  );
}

export default SaleCart;