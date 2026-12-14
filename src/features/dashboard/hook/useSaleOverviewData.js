import { useMemo } from "react";
import useGetAllSales from "../../sale/hook/useGetAllSales"; // កែ path តាមគម្រោងអ្នក
import { filterSalesByDateRange } from "../utils/dateRange";

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const EXCLUDED_STATUSES = ["cancelled", "canceled", "void", "refunded"];

function getDaysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function useSaleOverviewData({
  mode = "monthly", // "monthly" | "daily"
  year = new Date().getFullYear(),
  month = new Date().getMonth(), // 0 - 11
  dateFrom = "",
  dateTo = "",
} = {}) {
  const { data: response, isLoading, isError, error } = useGetAllSales({
    perPage: 100,
    dateFrom,
    dateTo,
  });

  const { xLabels, pData, hasSales } = useMemo(() => {
    const sales = Array.isArray(response?.data?.data)
      ? response.data.data
      : Array.isArray(response?.data)
      ? response.data
      : Array.isArray(response)
      ? response
      : [];
    const rawSales = filterSalesByDateRange(sales, dateFrom, dateTo);

    let hasAnyValidSale = false;

    if (mode === "daily") {
      const daysCount = getDaysInMonth(Number(year), Number(month));
      const dailyTotals = Array(daysCount).fill(0);
      const labels = Array.from({ length: daysCount }, (_, idx) => {
        const dayNum = idx + 1;
        return `${dayNum} ${MONTHS[month]}`;
      });

      rawSales.forEach((sale) => {
        if (!sale || typeof sale !== "object") return;

        const status = String(sale?.status ?? sale?.payment_status ?? "").toLowerCase();
        if (EXCLUDED_STATUSES.includes(status)) return;

        const dateValue =
          sale?.createdAt ?? sale?.created_at ?? sale?.date ?? sale?.orderDate ?? sale?.sale_date;
        if (!dateValue) return;

        const d = new Date(dateValue);
        if (Number.isNaN(d.getTime())) return;

        if (d.getFullYear() !== Number(year) || d.getMonth() !== Number(month)) return;

        const amount = Number(
          sale?.total ?? sale?.grandTotal ?? sale?.grand_total ?? sale?.final_total ?? sale?.amount ?? 0
        );
        if (!Number.isFinite(amount)) return;

        const dayIndex = d.getDate() - 1;
        if (dayIndex >= 0 && dayIndex < daysCount) {
          dailyTotals[dayIndex] += amount;
          hasAnyValidSale = true;
        }
      });

      return {
        xLabels: labels,
        pData: dailyTotals.map((val) => Number(val.toFixed(2))),
        hasSales: hasAnyValidSale,
      };
    }

    // Default: monthly
    const monthlyTotals = Array(12).fill(0);

    rawSales.forEach((sale) => {
      if (!sale || typeof sale !== "object") return;

      const status = String(sale?.status ?? sale?.payment_status ?? "").toLowerCase();
      if (EXCLUDED_STATUSES.includes(status)) return;

      const dateValue =
        sale?.createdAt ?? sale?.created_at ?? sale?.date ?? sale?.orderDate ?? sale?.sale_date;
      if (!dateValue) return;

      const d = new Date(dateValue);
      if (Number.isNaN(d.getTime())) return;

      if (d.getFullYear() !== Number(year)) return;

      const amount = Number(
        sale?.total ?? sale?.grandTotal ?? sale?.grand_total ?? sale?.final_total ?? sale?.amount ?? 0
      );
      if (!Number.isFinite(amount)) return;

      monthlyTotals[d.getMonth()] += amount;
      hasAnyValidSale = true;
    });

    return {
      xLabels: MONTHS,
      pData: monthlyTotals.map((val) => Number(val.toFixed(2))),
      hasSales: hasAnyValidSale,
    };
  }, [response, mode, year, month, dateFrom, dateTo]);

  return {
    xLabels,
    pData,
    hasSales,
    isLoading,
    isError,
    error,
  };
}

export default useSaleOverviewData;