import React, { useMemo } from "react";
import {
  BadgeDollarSign,
  CirclePercent,
  Radical,
  ShoppingBag,
  UsersRound,
} from "lucide-react";
import useGetAllSales from "../../sale/hook/useGetAllSales";
import useGetAllCustomer from "../../customer/hook/useGetAllCustomer";
import { filterSalesByDateRange } from "../utils/dateRange";

const EXCLUDED_STATUSES = ["cancelled", "canceled", "void", "refunded"];

function extractArray(response) {
  if (Array.isArray(response?.data?.data?.data)) return response.data.data.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response)) return response;
  return [];
}

function extractTotal(query, fallbackLength = 0) {
  const candidates = [
    query?.total,
    query?.data?.total,
    query?.data?.data?.total,
    query?.data?.data?.data?.total,
    query?.data?.meta?.total,
    query?.data?.data?.meta?.total,
    query?.meta?.total,
  ];

  for (const val of candidates) {
    const num = Number(val);
    if (Number.isFinite(num) && num >= 0) {
      return num;
    }
  }

  return fallbackLength;
}

function formatMoney(val) {
  const num = Number(val) || 0;
  return `$${num.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function MounthlySummery({ title = "Monthly Summary", dateFrom = "", dateTo = "" }) {
  const salesQuery = useGetAllSales({ perPage: 100, dateFrom, dateTo });
  const customerQuery = useGetAllCustomer();

  const isLoading = Boolean(salesQuery?.isLoading || customerQuery?.isLoading);

  const summary = useMemo(() => {
    const rawSales = filterSalesByDateRange(
      extractArray(salesQuery?.data),
      dateFrom,
      dateTo
    );
    const validSales = rawSales.filter((sale) => {
      if (!sale || typeof sale !== "object") return false;
      const status = String(
        sale?.status ?? sale?.payment_status ?? ""
      ).toLowerCase();
      return !EXCLUDED_STATUSES.includes(status);
    });

    const totalSales = validSales.reduce((acc, sale) => {
      const amount = Number(
        sale?.total ??
          sale?.grandTotal ??
          sale?.grand_total ??
          sale?.final_total ??
          sale?.amount ??
          0
      );
      return acc + (Number.isFinite(amount) ? amount : 0);
    }, 0);

    const totalOrders = extractTotal(salesQuery, validSales.length);

    const customersList = Array.isArray(customerQuery?.Customer)
      ? customerQuery.Customer
      : extractArray(customerQuery?.data);

    const totalCustomers = extractTotal(customerQuery, customersList.length);

    const totalProfit = validSales.reduce((acc, sale) => {
      const explicitProfit = Number(sale?.profit ?? NaN);
      if (Number.isFinite(explicitProfit)) return acc + explicitProfit;

      const revenue = Number(
        sale?.total ??
          sale?.grandTotal ??
          sale?.grand_total ??
          sale?.final_total ??
          sale?.amount ??
          0
      );
      const cost = Number(sale?.cost ?? sale?.total_cost ?? sale?.cost_total ?? 0);
      if (cost > 0 && Number.isFinite(revenue)) {
        return acc + (revenue - cost);
      }
      return acc;
    }, 0);

    const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

    return {
      totalSales,
      totalOrders,
      totalCustomers,
      totalProfit,
      avgOrderValue,
    };
  }, [salesQuery, customerQuery, dateFrom, dateTo]);

  const rows = [
    {
      label: "Total Sales",
      value: formatMoney(summary.totalSales),
      icon: <BadgeDollarSign color="blue" />,
    },
    {
      label: "Total Orders",
      value: Number(summary.totalOrders).toLocaleString("en-US"),
      icon: <ShoppingBag color="blue" />,
    },
    {
      label: "Total Customers",
      value: Number(summary.totalCustomers).toLocaleString("en-US"),
      icon: <UsersRound color="blue" />,
    },
    {
      label: "Total Profit",
      value: formatMoney(summary.totalProfit),
      icon: <CirclePercent color="blue" />,
    },
    {
      label: "Average Order Value",
      value: formatMoney(summary.avgOrderValue),
      icon: <Radical color="blue" />,
    },
  ];

  return (
    <div className="border border-gray-200 rounded-lg p-5 shadow-lg bg-white">
      <h1 className="font-medium mb-5">{title}</h1>

      {rows.map((row) => (
        <div
          key={row.label}
          className="flex justify-between mt-6 border-b-gray-200 border-b pb-3 last:border-b-0"
        >
          <div className="flex gap-3 justify-center items-center">
            <div>{row.icon}</div>
            <div>
              <h1 className="font-medium">{row.label}</h1>
            </div>
          </div>
          <div className="flex justify-center items-center">
            {isLoading ? (
              <span className="inline-block h-5 w-20 bg-gray-200 animate-pulse rounded" />
            ) : (
              <p className="font-medium">{row.value}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default MounthlySummery;