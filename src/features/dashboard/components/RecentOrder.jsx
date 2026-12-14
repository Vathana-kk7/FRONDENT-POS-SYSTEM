import React, { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useGetAllCustomer from "../../customer/hook/useGetAllCustomer";
import useGetAllSales from "../../sale/hook/useGetAllSales";
import { filterSalesByDateRange } from "../utils/dateRange";

const STATUS_STYLE = {
  Delivered: "bg-green-100 text-green-600",
  Completed: "bg-green-100 text-green-600",
  Paid: "bg-green-100 text-green-600",
  Processing: "bg-blue-100 text-blue-600",
  Pending: "bg-orange-100 text-orange-600",
  Cancelled: "bg-red-100 text-red-600",
  Canceled: "bg-red-100 text-red-600",
};

function formatStatus(rawStatus = "") {
  const clean = String(rawStatus || "Completed").trim();
  if (!clean) return "Completed";
  const lower = clean.toLowerCase();
  if (lower === "delivered" || lower === "completed" || lower === "paid") {
    return "Delivered";
  }
  if (lower === "processing" || lower === "partial") {
    return "Processing";
  }
  if (lower === "pending" || lower === "unpaid") {
    return "Pending";
  }
  if (lower === "cancelled" || lower === "canceled" || lower === "void") {
    return "Cancelled";
  }
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

function formatDate(rawDate) {
  if (!rawDate) return "-";
  const d = new Date(rawDate);
  if (Number.isNaN(d.getTime())) return String(rawDate);
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function extractArray(response) {
  if (Array.isArray(response?.data?.data)) return response.data.data;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response)) return response;
  return [];
}

function RecentOrderSkeleton({ rows = 5 }) {
  return (
    <tbody>
      {Array.from({ length: rows }).map((_, idx) => (
        <tr key={idx} className="border-b border-gray-100 last:border-b-0">
          <td className="px-5 py-3.5">
            <div className="h-4 w-20 bg-gray-200 animate-pulse rounded" />
          </td>
          <td className="px-5 py-3.5">
            <div className="h-4 w-28 bg-gray-200 animate-pulse rounded" />
          </td>
          <td className="px-5 py-3.5">
            <div className="h-4 w-16 bg-gray-200 animate-pulse rounded" />
          </td>
          <td className="px-5 py-3.5">
            <div className="h-6 w-20 bg-gray-200 animate-pulse rounded-md" />
          </td>
          <td className="px-5 py-3.5">
            <div className="h-4 w-24 bg-gray-200 animate-pulse rounded" />
          </td>
        </tr>
      ))}
    </tbody>
  );
}

function RecentOrder({
  limit = 5,
  viewAllPath = "/saleorder",
  dateFrom = "",
  dateTo = "",
}) {
  const navigate = useNavigate();

  const customerQuery = useGetAllCustomer();
  const salesQuery = useGetAllSales({ perPage: 100, dateFrom, dateTo });

  const customersList = useMemo(() => {
    if (Array.isArray(customerQuery?.Customer)) return customerQuery.Customer;
    return extractArray(customerQuery?.data);
  }, [customerQuery]);

  const isLoading = Boolean(salesQuery?.isLoading || customerQuery?.isLoading);
  const isError = Boolean(salesQuery?.isError);

  const orders = useMemo(() => {
    const customerMap = new Map(
      customersList
        .filter((c) => c && c.id !== undefined && c.id !== null)
        .map((c) => [String(c.id), c.name])
    );

    const rawSales = filterSalesByDateRange(
      extractArray(salesQuery?.data),
      dateFrom,
      dateTo
    );

    const mapped = rawSales
      .filter((sale) => sale && typeof sale === "object")
      .map((sale, idx) => {
        const rawDate =
          sale?.createdAt ??
          sale?.created_at ??
          sale?.date ??
          sale?.orderDate ??
          sale?.sale_date ??
          null;

        const timestamp = rawDate ? new Date(rawDate).getTime() : 0;

        const orderId =
          sale?.invoice_no ??
          sale?.invoiceNumber ??
          sale?.reference_no ??
          sale?.order_number ??
          sale?.code ??
          (sale?.id ? `INV-${String(sale.id).padStart(4, "0")}` : `ORD-${idx + 1}`);

        const customerId =
          sale?.customer_id ?? sale?.customerId ?? sale?.customer?.id;
        const customerName =
          sale?.customer?.name ??
          sale?.customer?.full_name ??
          sale?.customer_name ??
          sale?.customerName ??
          (customerId !== undefined && customerId !== null
            ? customerMap.get(String(customerId))
            : null) ??
          "Walk-in Customer";

        const amount = Number(
          sale?.total ??
            sale?.grandTotal ??
            sale?.grand_total ??
            sale?.final_total ??
            sale?.amount ??
            0
        );

        const formattedTotal = `$${(
          Number.isFinite(amount) ? amount : 0
        ).toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`;

        const status = formatStatus(
          sale?.status ?? sale?.payment_status ?? sale?.order_status
        );

        return {
          key: sale?.id ?? `${orderId}-${idx}`,
          id: orderId,
          customer: customerName,
          total: formattedTotal,
          status,
          date: formatDate(rawDate),
          _ts: Number.isNaN(timestamp) ? 0 : timestamp,
        };
      });

    mapped.sort((a, b) => b._ts - a._ts);
    return mapped.slice(0, limit);
  }, [salesQuery?.data, customersList, limit, dateFrom, dateTo]);

  return (
    <div className="w-full bg-white shadow-lg mb-5 border border-gray-200 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-5 border-b border-gray-200 flex justify-between items-center">
        <h2 className="text-base font-semibold text-gray-900">Recent Orders</h2>
        <div>
          <button
            type="button"
            onClick={() => navigate(viewAllPath)}
            className="flex items-center gap-2 text-sm font-medium text-blue-800 cursor-pointer hover:underline transition"
          >
            View all orders
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-700">
                Order ID
              </th>
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-700">
                Customer
              </th>
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-700">
                Total
              </th>
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-700">
                Status
              </th>
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-700">
                Date
              </th>
            </tr>
          </thead>

          {isLoading ? (
            <RecentOrderSkeleton rows={limit} />
          ) : isError ? (
            <tbody>
              <tr>
                <td
                  colSpan={5}
                  className="px-5 py-8 text-center text-sm text-red-500"
                >
                  មិនអាចទាញទិន្នន័យ Recent Orders បានទេ។
                </td>
              </tr>
            </tbody>
          ) : orders.length === 0 ? (
            <tbody>
              <tr>
                <td
                  colSpan={5}
                  className="px-5 py-8 text-center text-sm text-gray-400"
                >
                  មិនទាន់មាន Order ថ្មីៗនៅឡើយទេ។
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.key}
                  className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition"
                >
                  <td className="px-5 py-3.5 text-sm font-medium text-indigo-700">
                    {order.id}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-700">
                    {order.customer}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-700">
                    {order.total}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${
                        STATUS_STYLE[order.status] || "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-600">
                    {order.date}
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
      </div>
    </div>
  );
}

export default RecentOrder;