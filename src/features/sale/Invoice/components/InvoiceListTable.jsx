import { Download, Eye, Printer } from "lucide-react";
import { Link } from "react-router-dom";
import { formatCurrency } from "../../utils/posFormat";

const statusStyles = {
  draft: "bg-gray-100 text-gray-700",
  unpaid: "bg-amber-100 text-amber-800",
  partially_paid: "bg-orange-100 text-orange-800",
  paid: "bg-green-100 text-green-800",
  overdue: "bg-red-100 text-red-800",
  cancelled: "bg-gray-200 text-gray-700",
};

function formatStatus(status) {
  return String(status || "unpaid").replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date);
}

export default function InvoiceListTable({
  invoices,
  isLoading,
  isError,
  error,
  page,
  lastPage,
  from,
  to,
  total,
  onPageChange,
  onDownload,
  onPrint,
  downloadingId,
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-sm">
          <thead className="bg-gray-50 text-xs font-semibold text-gray-600">
            <tr>
              <th className="px-4 py-3 text-left">Invoice Number</th>
              <th className="px-4 py-3 text-left">Customer</th>
              <th className="px-4 py-3 text-left">Sale Order</th>
              <th className="px-4 py-3 text-left">Invoice Date</th>
              <th className="px-4 py-3 text-left">Due Date</th>
              <th className="px-4 py-3 text-right">Total Amount</th>
              <th className="px-4 py-3 text-right">Amount Paid</th>
              <th className="px-4 py-3 text-right">Balance Due</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan="10" className="px-4 py-12 text-center text-gray-500">Loading invoices...</td></tr>
            ) : isError ? (
              <tr><td colSpan="10" role="alert" className="px-4 py-12 text-center text-red-600">{error || "Invoices could not be loaded."}</td></tr>
            ) : invoices.length === 0 ? (
              <tr><td colSpan="10" className="px-4 py-12 text-center text-gray-500">No invoices found.</td></tr>
            ) : invoices.map((invoice) => (
              <tr key={invoice.id} className="border-t border-gray-100 hover:bg-gray-50/70">
                <td className="px-4 py-3 font-semibold text-blue-800">
                  <Link to={`/invoice/${invoice.id}`} className="hover:underline">{invoice.invoice_no}</Link>
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-800">{invoice.customer_name || "Walk-in customer"}</p>
                  {invoice.bill_to?.phone && <p className="mt-1 text-xs text-gray-500">{invoice.bill_to.phone}</p>}
                </td>
                <td className="px-4 py-3 text-gray-600">{invoice.sale_order_number || "—"}</td>
                <td className="px-4 py-3 whitespace-nowrap text-gray-600">{formatDate(invoice.invoice_date)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-gray-600">{formatDate(invoice.due_date)}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">{formatCurrency(invoice.total_amount)}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap text-green-700">{formatCurrency(invoice.amount_paid)}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap text-red-700">{formatCurrency(invoice.balance_due)}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[invoice.status] ?? statusStyles.unpaid}`}>
                    {formatStatus(invoice.status)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <Link to={`/invoice/${invoice.id}`} title="View invoice" aria-label={`View ${invoice.invoice_no}`} className="rounded-md p-2 text-gray-600 hover:bg-gray-100">
                      <Eye size={16} />
                    </Link>
                    <button type="button" title="Print invoice" aria-label={`Print ${invoice.invoice_no}`} onClick={() => onPrint(invoice.id)} className="rounded-md p-2 text-gray-600 hover:bg-gray-100">
                      <Printer size={16} />
                    </button>
                    <button type="button" title="Download invoice PDF" aria-label={`Download ${invoice.invoice_no}`} disabled={downloadingId === invoice.id} onClick={() => onDownload(invoice)} className="rounded-md p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50">
                      <Download size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <footer className="flex flex-col gap-3 border-t border-gray-200 px-4 py-3 text-xs text-gray-600 sm:flex-row sm:items-center sm:justify-between">
        <p>Showing {from || 0}–{to || 0} of {total || 0} invoices</p>
        <div className="flex items-center gap-2">
          <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className="rounded-md border border-gray-300 px-3 py-1.5 hover:bg-gray-50 disabled:opacity-40">Previous</button>
          <span>Page {page} of {Math.max(1, lastPage)}</span>
          <button type="button" disabled={page >= lastPage} onClick={() => onPageChange(page + 1)} className="rounded-md border border-gray-300 px-3 py-1.5 hover:bg-gray-50 disabled:opacity-40">Next</button>
        </div>
      </footer>
    </section>
  );
}
