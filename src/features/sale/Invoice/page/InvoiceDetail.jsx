import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { ArrowLeft, ChevronDown, Download, Ellipsis, Printer } from "lucide-react";
import Swal from "sweetalert2";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { showToast } from "../../../../utils/toast";
import { formatCurrency } from "../../utils/posFormat";
import InvoiceCart from "../components/InvoiceCart";
import InvoiceTable from "../components/InvoiceTable";
import useGetInvoiceById from "../hook/useGetInvoiceById";
import useGetInvoicePayments from "../hook/useGetInvoicePayments";
import useGetInvoiceTimeline from "../hook/useGetInvoiceTimeline";
import useInvoiceActions from "../hook/useInvoiceActions";
import downloadInvoicePdf from "../utils/downloadInvoicePdf";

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

function getErrorMessage(error, fallback) {
  return error?.response?.data?.message || error?.message || fallback;
}

export default function InvoiceDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const invoiceQuery = useGetInvoiceById(id);
  const paymentsQuery = useGetInvoicePayments(id);
  const timelineQuery = useGetInvoiceTimeline(id);
  const { cancelInvoice, recordInvoicePayment, isCancelling, isRecordingPayment } = useInvoiceActions();
  const invoice = invoiceQuery.data;
  const payments = paymentsQuery.data ?? [];
  const timeline = timelineQuery.data ?? [];
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      amount: "",
      payment_method: "cash",
      reference_no: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (invoice && searchParams.get("print") === "1") {
      const timer = window.setTimeout(() => window.print(), 300);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [invoice, searchParams]);

  async function handleDownload() {
    try {
      await downloadInvoicePdf(invoice);
    } catch (error) {
      showToast(getErrorMessage(error, "Invoice PDF could not be downloaded."), "error");
    }
  }

  async function handleCancel() {
    const result = await Swal.fire({
      title: "Cancel invoice?",
      text: "The invoice and its payment history will be kept. This does not change stock or refund payments.",
      input: "textarea",
      inputLabel: "Cancellation reason",
      inputPlaceholder: "Enter the reason for cancellation",
      inputAttributes: { "aria-label": "Cancellation reason" },
      showCancelButton: true,
      confirmButtonText: "Cancel invoice",
      confirmButtonColor: "#b91c1c",
      inputValidator: (value) => (value?.trim().length >= 3 ? undefined : "Enter a reason of at least 3 characters."),
    });
    if (!result.isConfirmed) return;

    try {
      await cancelInvoice({ id, reason: result.value.trim() });
      setIsMoreOpen(false);
      showToast("Invoice cancelled. Payment history has been retained.", "success");
    } catch (error) {
      showToast(getErrorMessage(error, "Invoice could not be cancelled."), "error");
    }
  }

  async function onRecordPayment(values) {
    try {
      await recordInvoicePayment({ id, ...values });
      reset();
      showToast("Payment recorded successfully.", "success");
    } catch (error) {
      showToast(getErrorMessage(error, "Payment could not be recorded."), "error");
    }
  }

  if (invoiceQuery.isLoading) {
    return <main className="px-5 py-8 text-sm text-gray-500">Loading invoice...</main>;
  }
  if (invoiceQuery.isError || !invoice) {
    return (
      <main className="px-5 py-8">
        <p role="alert" className="text-sm text-red-600">
          {getErrorMessage(invoiceQuery.error, "Invoice could not be loaded.")}
        </p>
        <Link to="/invoice" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-blue-800">
          <ArrowLeft size={16} /> Back to invoices
        </Link>
      </main>
    );
  }

  return (
    <main className="invoice-detail-page px-5 pb-6">
      <style>{`
        @media print {
          @page { size: A4; margin: 12mm; }
          body * { visibility: hidden !important; }
          .invoice-print-area, .invoice-print-area * { visibility: visible !important; }
          .invoice-print-area { position: absolute; inset: 0; width: 100%; margin: 0; padding: 0; border: 0; box-shadow: none; }
          .invoice-no-print { display: none !important; }
          .invoice-detail-page { padding: 0 !important; }
          .invoice-print-area section, .invoice-print-area tr { break-inside: avoid; }
          .invoice-print-area thead { display: table-header-group; }
        }
      `}</style>

      <div className="invoice-no-print mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link to="/invoice" className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-800">
          <ArrowLeft size={17} /> Invoices
        </Link>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => window.print()} className="inline-flex h-10 items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm text-gray-700 hover:bg-gray-50">
            <Printer size={16} /> Print
          </button>
          <button type="button" onClick={handleDownload} className="inline-flex h-10 items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm text-gray-700 hover:bg-gray-50">
            <Download size={16} /> Download PDF
          </button>
          <div className="relative">
            <button type="button" onClick={() => setIsMoreOpen((open) => !open)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-800 px-4 text-sm font-medium text-white hover:bg-blue-900">
              <Ellipsis size={17} /> More Actions <ChevronDown size={15} />
            </button>
            {isMoreOpen && (
              <div className="absolute right-0 z-20 mt-1 min-w-44 rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
                {invoice.status !== "cancelled" ? (
                  <button type="button" disabled={isCancelling} onClick={handleCancel} className="w-full rounded-md px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50 disabled:opacity-50">
                    Cancel invoice
                  </button>
                ) : (
                  <p className="px-3 py-2 text-sm text-gray-500">Invoice cancelled</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <section className="invoice-print-area rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-200 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-xl font-semibold text-gray-900">Sales Invoice</h1>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[invoice.status] ?? statusStyles.unpaid}`}>
                {formatStatus(invoice.status)}
              </span>
            </div>
            <p className="mt-1 text-sm text-gray-500">{invoice.invoice_no}</p>
            {invoice.status === "cancelled" && invoice.cancel_reason && (
              <p className="mt-2 text-xs text-red-700">Cancellation reason: {invoice.cancel_reason}</p>
            )}
          </div>
          <p className="text-right text-sm text-gray-500">
            Total <span className="ml-2 font-bold text-gray-900">{formatCurrency(invoice.total_amount)}</span>
          </p>
        </header>

        <InvoiceCart invoice={invoice} />
        {(paymentsQuery.isError || timelineQuery.isError) && (
          <p role="alert" className="mt-4 text-sm text-red-600">Invoice payment history or timeline could not be loaded.</p>
        )}
        {paymentsQuery.isLoading || timelineQuery.isLoading ? (
          <p className="mt-5 text-sm text-gray-500">Loading payment history and timeline...</p>
        ) : (
          <InvoiceTable invoice={invoice} payments={payments} timeline={timeline} />
        )}

        {Number(invoice.balance_due) > 0 && invoice.status !== "cancelled" && (
          <form onSubmit={handleSubmit(onRecordPayment)} className="invoice-no-print mt-5 rounded-lg border border-gray-200 p-4">
            <h2 className="mb-3 text-sm font-semibold text-gray-900">Record Payment</h2>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <label className="text-xs font-medium text-gray-600">
                Amount (balance {formatCurrency(invoice.balance_due)})
                <input
                  type="number"
                  min="0.01"
                  max={invoice.balance_due}
                  step="0.01"
                  {...register("amount", {
                    required: "Enter the payment amount.",
                    pattern: { value: /^\d+(?:\.\d{1,2})?$/, message: "Use up to two decimal places." },
                    validate: (value) => Number(value) <= Number(invoice.balance_due) || "Payment cannot exceed the balance due.",
                  })}
                  className="mt-1 h-10 w-full rounded-md border border-gray-300 px-3 text-sm font-normal text-gray-900"
                />
                {errors.amount && <span role="alert" className="mt-1 block text-red-600">{errors.amount.message}</span>}
              </label>
              <label className="text-xs font-medium text-gray-600">
                Payment Method
                <select {...register("payment_method", { required: true })} className="mt-1 h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm font-normal text-gray-900">
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="bakong">Bakong</option>
                  <option value="bank_transfer">Bank transfer</option>
                </select>
              </label>
              <label className="text-xs font-medium text-gray-600">
                Reference Number
                <input {...register("reference_no")} maxLength="255" className="mt-1 h-10 w-full rounded-md border border-gray-300 px-3 text-sm font-normal text-gray-900" />
              </label>
              <label className="text-xs font-medium text-gray-600">
                Notes
                <input {...register("notes")} maxLength="2000" className="mt-1 h-10 w-full rounded-md border border-gray-300 px-3 text-sm font-normal text-gray-900" />
              </label>
            </div>
            <div className="mt-3 flex justify-end">
              <button type="submit" disabled={isRecordingPayment} className="rounded-lg bg-blue-800 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-50">
                {isRecordingPayment ? "Recording..." : "Save Payment"}
              </button>
            </div>
          </form>
        )}
      </section>
    </main>
  );
}
