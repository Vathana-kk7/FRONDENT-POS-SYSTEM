import { useEffect, useState } from "react";
import { CalendarDays, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { showToast } from "../../../../utils/toast";
import useGetAllInvoices from "../hook/useGetAllInvoices";
import InvoiceListTable from "../components/InvoiceListTable";
import downloadInvoicePdf from "../utils/downloadInvoicePdf";

export default function Invoice() {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState("invoice_date");
  const [sortDirection, setSortDirection] = useState("desc");
  const [page, setPage] = useState(1);
  const [downloadingId, setDownloadingId] = useState(null);
  const query = useGetAllInvoices({
    page,
    per_page: 15,
    search,
    status,
    date_from: dateFrom,
    date_to: dateTo,
    sort_by: sortBy,
    sort_direction: sortDirection,
  });
  const response = query.data;
  const invoices = response?.data ?? [];
  const pagination = response?.meta ?? {};

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchText.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  async function handleDownload(invoice) {
    setDownloadingId(invoice.id);
    try {
      await downloadInvoicePdf(invoice);
    } catch (error) {
      showToast(error?.response?.data?.message || "Invoice PDF could not be downloaded.", "error");
    } finally {
      setDownloadingId(null);
    }
  }

  function handlePrint(invoiceId) {
    navigate(`/invoice/${invoiceId}?print=1`);
  }

  function updateFilter(setter, value) {
    setter(value);
    setPage(1);
  }

  return (
    <main className="space-y-5 px-5 pb-6">
      <header>
        <h1 className="text-xl font-semibold text-gray-900">Invoice Management</h1>
        <p className="mt-1 text-sm text-gray-500">View, search, and manage invoices generated from completed sales.</p>
      </header>

      <section className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 md:grid-cols-2 xl:grid-cols-[minmax(240px,1.5fr)_180px_170px_170px_190px]">
        <label className="relative block">
          <span className="sr-only">Search invoices</span>
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            autoComplete="off"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Search invoice, customer, or phone"
            className="h-10 w-full rounded-lg border border-gray-300 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
          />
        </label>
        <label>
          <span className="sr-only">Invoice status</span>
          <select value={status} onChange={(event) => updateFilter(setStatus, event.target.value)} className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm">
            <option value="">All statuses</option>
            <option value="draft">Draft</option>
            <option value="unpaid">Unpaid</option>
            <option value="partially_paid">Partially Paid</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
        <label className="relative">
          <span className="sr-only">From date</span>
          <CalendarDays size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="date" value={dateFrom} onChange={(event) => updateFilter(setDateFrom, event.target.value)} className="h-10 w-full rounded-lg border border-gray-300 pl-9 pr-2 text-sm" />
        </label>
        <label className="relative">
          <span className="sr-only">To date</span>
          <CalendarDays size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="date" min={dateFrom || undefined} value={dateTo} onChange={(event) => updateFilter(setDateTo, event.target.value)} className="h-10 w-full rounded-lg border border-gray-300 pl-9 pr-2 text-sm" />
        </label>
        <label>
          <span className="sr-only">Sort invoices</span>
          <select
            value={`${sortBy}:${sortDirection}`}
            onChange={(event) => {
              const [nextSortBy, nextDirection] = event.target.value.split(":");
              setSortBy(nextSortBy);
              setSortDirection(nextDirection);
              setPage(1);
            }}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm"
          >
            <option value="invoice_date:desc">Newest invoice date</option>
            <option value="invoice_date:asc">Oldest invoice date</option>
            <option value="total_amount:desc">Highest total amount</option>
            <option value="total_amount:asc">Lowest total amount</option>
          </select>
        </label>
      </section>

      <InvoiceListTable
        invoices={invoices}
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error?.response?.data?.message}
        page={pagination.current_page ?? page}
        lastPage={pagination.last_page ?? 1}
        from={pagination.from}
        to={pagination.to}
        total={pagination.total}
        onPageChange={setPage}
        onDownload={handleDownload}
        onPrint={(invoiceId) => handlePrint(invoiceId)}
        downloadingId={downloadingId}
      />
    </main>
  );
}
