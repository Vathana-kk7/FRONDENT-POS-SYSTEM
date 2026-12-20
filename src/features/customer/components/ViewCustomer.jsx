import { X } from "lucide-react";
import { useState } from "react";
import { getCustomerImageUrl } from "../utils/customerImage";
import { useTranslation } from "../../../utils/i18n";

function Detail({ label, value }) {
  const t = useTranslation();
  return (
    <div>
      <dt className="text-sm text-gray-500">{t(label)}</dt>
      <dd className="mt-1 break-words font-medium text-gray-900">{value || "—"}</dd>
    </div>
  );
}

export default function ViewCustomer({ customer, onClose }) {
  const [isImageOpen, setIsImageOpen] = useState(false);
  const t = useTranslation();

  if (!customer) return null;

  const image = getCustomerImageUrl(customer.image);
  const totalSalesAmount = customer.total_sales ?? customer.totalSales ?? 0;
  const totalSales = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(totalSalesAmount) || 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="view-customer-title"
        className="w-full max-w-xl rounded-xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between border-b border-gray-200 pb-4">
          <div className="flex items-center gap-4">
            {image ? (
              <button
                type="button"
                onClick={() => setIsImageOpen(true)}
                aria-label="View full customer photo"
                title="Click to view full photo"
                className="shrink-0 cursor-zoom-in rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <img
                  src={image}
                  alt=""
                  className="h-28 w-28 rounded-full border-4 border-blue-100 object-cover shadow-sm"
                  onError={(event) => { event.currentTarget.src = "/Images/people.png"; }}
                />
              </button>
            ) : (
              <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-blue-100 bg-blue-50 text-4xl font-semibold text-blue-800">
                {(customer.name || "?").charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h2 id="view-customer-title" className="text-xl font-semibold text-gray-900">
                {customer.name || "Customer details"}
              </h2>
              <p className="text-sm text-gray-500">{t("Customer profile")}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customer details"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
          <p className="text-sm font-medium text-blue-800">{t("Total Sales")}</p>
          <p className="mt-1 text-2xl font-bold text-blue-950">{totalSales}</p>
        </div>

        <dl className="grid grid-cols-1 gap-5 py-5 sm:grid-cols-2">
          <Detail label="Email" value={customer.email} />
          <Detail label="Phone" value={customer.phone} />
          <Detail label="Address" value={customer.address} />
          <Detail label="Group" value={customer.group || "Standard"} />
          <Detail label="Status" value={customer.status || "Active"} />
          <Detail label="Total sales" value={totalSales} />
        </dl>

        <div className="flex justify-end border-t border-gray-200 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-blue-800 px-5 py-2 text-sm font-medium text-white hover:bg-blue-900"
          >
            {t("Close")}
          </button>
        </div>
      </section>
      {isImageOpen && image && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Full customer photo"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsImageOpen(false);
          }}
        >
          <button
            type="button"
            onClick={() => setIsImageOpen(false)}
            aria-label="Close full customer photo"
            className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X size={24} />
          </button>
          <img
            src={image}
            alt={`${customer.name || "Customer"} full profile`}
            className="max-h-[85vh] max-w-[90vw] rounded-lg bg-white object-contain shadow-2xl"
            onError={(event) => { event.currentTarget.src = "/Images/people.png"; }}
          />
        </div>
      )}
    </div>
  );
}
