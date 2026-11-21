import { formatCurrency } from "../../utils/posFormat";

function InfoCard({ title, children, className = "" }) {
  return (
    <section className={`rounded-lg border border-gray-200 bg-white p-4 ${className}`}>
      <h2 className="mb-3 text-sm font-semibold text-gray-800">{title}</h2>
      {children}
    </section>
  );
}

function Detail({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-3 text-xs">
      <dt className="shrink-0 text-gray-500">{label}</dt>
      <dd className="text-right font-medium text-gray-800">{value || "—"}</dd>
    </div>
  );
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date);
}

export default function InvoiceCart({ invoice }) {
  if (!invoice) return null;
  const billTo = invoice.bill_to ?? {};
  const shipTo = invoice.ship_to ?? {};
  const hasShipTo = shipTo.name || shipTo.email || shipTo.phone || shipTo.address;

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      <InfoCard title="Bill To">
        <p className="mb-2 text-sm font-semibold text-gray-900">{billTo.name || "Walk-in customer"}</p>
        <dl className="space-y-2">
          <Detail label="Address" value={billTo.address} />
          <Detail label="Email" value={billTo.email} />
          <Detail label="Phone" value={billTo.phone} />
        </dl>
      </InfoCard>

      <InfoCard title="Ship To">
        {hasShipTo ? (
          <>
            <p className="mb-2 text-sm font-semibold text-gray-900">{shipTo.name}</p>
            <dl className="space-y-2">
              <Detail label="Address" value={shipTo.address} />
              <Detail label="Email" value={shipTo.email} />
              <Detail label="Phone" value={shipTo.phone} />
            </dl>
          </>
        ) : (
          <p className="text-xs text-gray-500">No separate shipping address on record.</p>
        )}
      </InfoCard>

      <InfoCard title="Invoice Information">
        <dl className="space-y-2">
          <Detail label="Invoice Date" value={formatDate(invoice.invoice_date)} />
          <Detail label="Due Date" value={formatDate(invoice.due_date)} />
          <Detail label="Sale Order" value={invoice.sale_order_number} />
          <Detail label="Payment Terms" value={invoice.payment_terms} />
          <Detail label="Salesperson" value={invoice.salesperson} />
        </dl>
      </InfoCard>

      <InfoCard title="Payment Summary" className="bg-blue-50/50">
        <p className="text-xs text-gray-500">Total Amount</p>
        <p className="mb-4 text-2xl font-bold text-blue-800">{formatCurrency(invoice.total_amount)}</p>
        <dl className="space-y-2 border-t border-gray-200 pt-3">
          <Detail label="Amount Paid" value={<span className="text-green-700">{formatCurrency(invoice.amount_paid)}</span>} />
          <Detail label="Balance Due" value={<span className="text-red-700">{formatCurrency(invoice.balance_due)}</span>} />
        </dl>
      </InfoCard>
    </div>
  );
}
