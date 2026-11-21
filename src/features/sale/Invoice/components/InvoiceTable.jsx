import { formatCurrency, getProductImageUrl } from "../../utils/posFormat";

function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function formatMethod(value) {
  return String(value || "—").replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function InvoiceTable({ invoice, payments = [], timeline = [] }) {
  if (!invoice) return null;
  const items = invoice.items ?? [];

  return (
    <div className="mt-5 overflow-hidden rounded-lg border border-gray-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-sm">
          <thead className="bg-gray-50 text-xs text-gray-600">
            <tr>
              <th className="px-3 py-3 text-left">#</th>
              <th className="px-3 py-3 text-left">Product</th>
              <th className="px-3 py-3 text-left">Description</th>
              <th className="px-3 py-3 text-right">Qty</th>
              <th className="px-3 py-3 text-right">Unit Price</th>
              <th className="px-3 py-3 text-right">Discount</th>
              <th className="px-3 py-3 text-right">Tax</th>
              <th className="px-3 py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.length > 0 ? items.map((item, index) => (
              <tr key={item.id} className="border-t border-gray-100">
                <td className="px-3 py-3 text-gray-500">{index + 1}</td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-2">
                    <img
                      src={getProductImageUrl(item.image)}
                      alt=""
                      onError={(event) => { event.currentTarget.src = "/Images/no.png"; }}
                      className="h-10 w-10 rounded bg-gray-50 object-contain"
                    />
                    <div className="min-w-0">
                      <p className="max-w-48 truncate font-medium text-gray-800">{item.product_name}</p>
                      <p className="text-xs text-gray-500">{item.sku || "—"}</p>
                    </div>
                  </div>
                </td>
                <td className="max-w-56 px-3 py-3 text-xs text-gray-600">{item.description || "—"}</td>
                <td className="px-3 py-3 text-right">{item.quantity}</td>
                <td className="px-3 py-3 text-right">{formatCurrency(item.unit_price)}</td>
                <td className="px-3 py-3 text-right">{formatCurrency(item.discount)}</td>
                <td className="px-3 py-3 text-right">{formatCurrency(item.tax)}</td>
                <td className="px-3 py-3 text-right font-medium">{formatCurrency(item.amount)}</td>
              </tr>
            )) : (
              <tr><td colSpan="8" className="px-4 py-8 text-center text-sm text-gray-500">No items found for this invoice.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="grid gap-5 border-t border-gray-200 p-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section>
          <h2 className="mb-2 text-sm font-semibold text-gray-800">Notes</h2>
          <p className="whitespace-pre-line text-sm text-gray-600">{invoice.notes || "No notes recorded."}</p>
        </section>
        <dl className="space-y-2 rounded-lg border border-gray-200 p-4 text-sm">
          <div className="flex justify-between gap-3"><dt className="text-gray-500">Subtotal</dt><dd>{formatCurrency(invoice.subtotal)}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-gray-500">Discount</dt><dd>-{formatCurrency(invoice.discount)}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-gray-500">Tax</dt><dd>{formatCurrency(invoice.tax)}</dd></div>
          <div className="flex justify-between gap-3 border-t border-gray-200 pt-3 font-bold text-blue-800"><dt>Total Amount</dt><dd>{formatCurrency(invoice.total_amount)}</dd></div>
        </dl>
      </div>

      <div className="grid gap-4 border-t border-gray-200 p-4 xl:grid-cols-2">
        <section className="overflow-hidden rounded-lg border border-gray-200">
          <header className="border-b border-gray-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-gray-800">Payment History</h2>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[500px] text-xs">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-3 py-2 text-left">Date</th>
                  <th className="px-3 py-2 text-left">Method</th>
                  <th className="px-3 py-2 text-left">Reference</th>
                  <th className="px-3 py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {payments.length > 0 ? payments.map((payment) => (
                  <tr key={payment.id} className="border-t border-gray-100">
                    <td className="px-3 py-2">{formatDateTime(payment.paid_at)}</td>
                    <td className="px-3 py-2">{formatMethod(payment.payment_method)}</td>
                    <td className="px-3 py-2">{payment.reference_no || "—"}</td>
                    <td className="px-3 py-2 text-right font-medium">{formatCurrency(payment.amount)}</td>
                  </tr>
                )) : (
                  <tr><td colSpan="4" className="px-3 py-5 text-center text-gray-500">No payments recorded.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end gap-3 border-t border-gray-100 px-4 py-3 text-sm">
            <span className="font-semibold text-gray-600">Total Paid</span>
            <span className="font-bold text-green-700">{formatCurrency(invoice.amount_paid)}</span>
          </div>
        </section>

        <section className="overflow-hidden rounded-lg border border-gray-200">
          <header className="border-b border-gray-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-gray-800">Invoice Timeline</h2>
          </header>
          <ol className="divide-y divide-gray-100 px-4">
            {timeline.length > 0 ? timeline.map((event) => (
              <li key={event.id} className="flex gap-3 py-3">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-700" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-gray-800">{event.description}</p>
                  <p className="mt-1 text-[11px] text-gray-500">
                    {formatDateTime(event.created_at)}{event.created_by ? ` · ${event.created_by}` : ""}
                  </p>
                </div>
              </li>
            )) : (
              <li className="py-5 text-center text-xs text-gray-500">No timeline events.</li>
            )}
          </ol>
        </section>
      </div>
    </div>
  );
}
