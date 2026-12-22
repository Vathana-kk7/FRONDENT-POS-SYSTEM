import { Ban, Eye } from "lucide-react";
import { formatCurrency } from "../../utils/posFormat";
import { formatAppDateTime } from "../../../../utils/formatSettings";
import { useTranslation } from "../../../../utils/i18n";

function formatDate(date) {
  return formatAppDateTime(date);
}

export default function SaleOrderTable({
  sales = [],
  isLoading,
  isError,
  onView,
  onCancel,
  cancellingSaleId,
}) {
  const t = useTranslation();
  return (
    <div className="mt-5 max-h-[575px] overflow-auto rounded-xl border border-gray-200 bg-white shadow-sm">
      <table className="min-w-full text-sm">
        <thead className="sticky top-0 z-10 bg-gray-100 text-left text-gray-700">
          <tr>
            <th className="px-5 py-4 font-semibold">{t("Invoice Number")}</th>
            <th className="px-5 py-4 font-semibold">{t("Customer")}</th>
            <th className="px-5 py-4 font-semibold">{t("Location")}</th>
            <th className="px-5 py-4 font-semibold">{t("Sale Date")}</th>
            <th className="px-5 py-4 font-semibold">{t("Cashier")}</th>
            <th className="px-5 py-4 text-right font-semibold">{t("Total")}</th>
            <th className="px-5 py-4 font-semibold">{t("Payment Method")}</th>
            <th className="px-5 py-4 font-semibold">{t("Payment Status")}</th>
            <th className="px-5 py-4 text-center font-semibold">{t("Actions")}</th>
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            Array.from({ length: 6 }, (_, index) => (
              <tr key={`loading-${index}`} className="animate-pulse border-t border-gray-100">
                {Array.from({ length: 9 }, (_, cell) => (
                  <td key={cell} className="px-5 py-5"><div className="h-4 rounded bg-gray-200" /></td>
                ))}
              </tr>
            ))
          ) : isError ? (
            <tr><td colSpan={9} className="px-5 py-12 text-center text-red-600">{t("Sales could not be loaded. Refresh and try again.")}</td></tr>
          ) : sales.length === 0 ? (
            <tr><td colSpan={9} className="px-5 py-12 text-center text-gray-500">{t("No sales match these filters.")}</td></tr>
          ) : sales.map((sale) => (
            <tr key={sale.id} className="border-t border-gray-100 transition hover:bg-blue-50">
              <td className="px-5 py-4 font-semibold text-blue-800">{sale.invoice_no}</td>
              <td className="px-5 py-4">{sale.customer?.name || t("Walk-in")}</td>
              <td className="px-5 py-4">{sale.customer?.address || "—"}</td>
              <td className="px-5 py-4">{formatDate(sale.sale_date)}</td>
              <td className="px-5 py-4">{sale.cashier?.name || "—"}</td>
              <td className="px-5 py-4 text-right font-medium">{formatCurrency(sale.total)}</td>
              <td className="px-5 py-4 capitalize">{String(sale.payment_method || "cash").replaceAll("_", " ")}</td>
              <td className="px-5 py-4">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                  sale.status === "cancelled"
                    ? "bg-gray-100 text-gray-700"
                    : "bg-green-50 text-green-700"
                }`}>
                  {sale.status === "cancelled" ? t("Cancelled") : t(sale.payment_status || "paid")}
                </span>
              </td>
              <td className="px-5 py-4">
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    aria-label={`View receipt ${sale.invoice_no}`}
                    onClick={() => onView?.(sale)}
                    className="rounded-lg border border-blue-200 p-2 hover:bg-white"
                  >
                    <Eye size={18} className="text-blue-700" />
                  </button>
                  {onCancel && sale.status === "completed" && (
                    <button
                      type="button"
                      aria-label={`${t("Void sale")} ${sale.invoice_no}`}
                      title={t("Void sale")}
                      disabled={cancellingSaleId === sale.id}
                      onClick={() => onCancel(sale)}
                      className="rounded-lg border border-red-200 p-2 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Ban size={18} className="text-red-700" />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
