import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useQueryClient } from "@tanstack/react-query";
import SaleReceiptModal from "../../components/SaleReceiptModal";
import useGetAllSales from "../../hook/useGetAllSales";
import SaleService from "../../service/SaleService";
import SaleOrderPagination from "../components/SaleOrderPagination";
import SaleOrderTable from "../components/SaleOrderTable";
import { useTranslation } from "../../../../utils/i18n";
import { useAuthContext } from "../../../../context/AuthContext";
import { showToast } from "../../../../utils/toast";

const PER_PAGE = 20;

export default function SaleOrder() {
  const t = useTranslation();
  const queryClient = useQueryClient();
  const { user } = useAuthContext();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [page, setPage] = useState(1);
  const [selectedSale, setSelectedSale] = useState(null);
  const [cancellingSaleId, setCancellingSaleId] = useState(null);
  const roleName = typeof user?.role === "string" ? user.role : user?.role?.name;
  const canCancelSales = ["admin", "manager"].includes(String(roleName ?? "").toLowerCase());

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const { data: response, isLoading, isFetching, isError, error } = useGetAllSales({
    page,
    perPage: PER_PAGE,
    search,
    dateFrom,
    dateTo,
    paymentStatus,
  });
  const pagination = response?.data;
  const sales = Array.isArray(pagination?.data) ? pagination.data : [];
  // console.log(sales.length);
  const lastPage = Number(pagination?.last_page) || 1;
  const total = Number(pagination?.total) || 0;
  // console.log("Total",total);

  function resetFilters() {
    setSearchInput("");
    setSearch("");
    setDateFrom("");
    setDateTo("");
    setPaymentStatus("");
    setPage(1);
  }

  async function cancelSale(sale) {
    const result = await Swal.fire({
      title: t("Void this sale?"),
      text: t("Stock will be restored. Payment history will remain, and no refund will be issued."),
      input: "textarea",
      inputLabel: t("Cancellation reason"),
      inputValue: t("Cancelled at the user's request."),
      inputPlaceholder: t("Enter the reason for cancellation"),
      inputAttributes: { "aria-label": t("Cancellation reason") },
      showCancelButton: true,
      confirmButtonText: t("Void sale"),
      confirmButtonColor: "#b91c1c",
      inputValidator: (value) => (
        value?.trim().length >= 3
          ? undefined
          : t("Enter a reason of at least 3 characters.")
      ),
    });
    if (!result.isConfirmed) return;

    setCancellingSaleId(sale.id);
    try {
      await SaleService.cancel(sale.id, { reason: result.value.trim() });
      await queryClient.invalidateQueries({ queryKey: ["sales"] });
      showToast(t("Sale cancelled and stock restored."), "success");
    } catch (requestError) {
      const message = requestError?.response?.data?.message
        || requestError?.message
        || t("Sale could not be cancelled.");
      showToast(message, "error");
    } finally {
      setCancellingSaleId(null);
    }
  }

  return (
    <div className="px-5 pb-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">{t("Sales History")}</h1>
          <p className="mt-1 text-sm text-gray-500">{t("Search completed sales and view or print receipts.")}</p>
        </div>
        <p className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-800">
          {isFetching ? "Updating..." : `${total} sale${total === 1 ? "" : "s"}`}
        </p>
      </div>

      <section className="mt-5 flex flex-wrap items-end gap-3 rounded-xl border border-gray-200 bg-white p-4">
        <label className="min-w-[220px] flex-1 text-xs font-medium text-gray-600">
          {t("Search invoice, customer, cashier, or location")}
          <span className="relative mt-1 block">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder={t("Invoice, customer, cashier, or address")}
              className="h-10 w-full rounded-lg border border-gray-200 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </span>
        </label>
        <label className="text-xs font-medium text-gray-600">
          {t("From")}
          <input
            type="date"
            value={dateFrom}
            max={dateTo || undefined}
            onChange={(event) => {
              setDateFrom(event.target.value);
              setPage(1);
            }}
            className="mt-1 block h-10 rounded-lg border border-gray-200 px-3 text-sm"
          />
        </label>
        <label className="text-xs font-medium text-gray-600">
          {t("To")}
          <input
            type="date"
            value={dateTo}
            min={dateFrom || undefined}
            onChange={(event) => {
              setDateTo(event.target.value);
              setPage(1);
            }}
            className="mt-1 block h-10 rounded-lg border border-gray-200 px-3 text-sm"
          />
        </label>
        <label className="text-xs font-medium text-gray-600">
          {t("Payment status")}
          <select
            value={paymentStatus}
            onChange={(event) => {
              setPaymentStatus(event.target.value);
              setPage(1);
            }}
            className="mt-1 block h-10 min-w-36 rounded-lg border border-gray-200 bg-white px-3 text-sm"
          >
            <option value="">{t("All statuses")}</option>
            <option value="paid">{t("Paid")}</option>
            <option value="partial">{t("Partial")}</option>
            <option value="unpaid">{t("Unpaid")}</option>
          </select>
        </label>
        <button type="button" onClick={resetFilters} className="flex h-10 items-center gap-1 rounded-lg px-3 text-sm text-gray-600 hover:bg-gray-100">
          <X size={16} /> {t("Clear")}
        </button>
      </section>

      {isError && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error?.response?.data?.message || t("Sales could not be loaded.")}
        </p>
      )}
      <SaleOrderTable
        sales={sales}
        isLoading={isLoading}
        isError={isError}
        onView={setSelectedSale}
        onCancel={canCancelSales ? cancelSale : undefined}
        cancellingSaleId={cancellingSaleId}
      />
      {total > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm text-gray-600">
            Showing {pagination?.from ?? 0} to {pagination?.to ?? 0} of {total} sales
          </span>
          <SaleOrderPagination
            count={lastPage}
            page={page}
            disabled={isFetching}
            onChange={(_, value) => setPage(value)}
          />
        </div>
      )}

      {selectedSale && <SaleReceiptModal sale={selectedSale} onClose={() => setSelectedSale(null)} />}
    </div>
  );
}
