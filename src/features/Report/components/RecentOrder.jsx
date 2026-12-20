import React from 'react';
import { ArrowRight } from 'lucide-react';

function RecentOrder({ transfers = [] }) {
  const orders = [...transfers]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 9)
    .map((transfer) => ({
      id: transfer.transfer_no,
      customer: `${transfer.source_warehouse?.name ?? "—"} -> ${transfer.destination_warehouse?.name ?? "—"}`,
      status: transfer.status,
      date: transfer.created_at
        ? new Date(transfer.created_at).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" })
        : "—",
    }));

  const statusStyle = {
    Delivered: 'bg-green-100 text-green-600',
    Completed: 'bg-green-100 text-green-600',
    Processing: 'bg-blue-100 text-blue-600',
    'In Transit': 'bg-blue-100 text-blue-600',
    Pending: 'bg-orange-100 text-orange-600',
    Cancelled: 'bg-red-100 text-red-600',
    'Partially Fulfilled': 'bg-purple-100 text-purple-600',
  };

  return (
    <div className="w-full bg-white shadow-lg border border-gray-200 rounded-xl overflow-hidden">

      {/* Header */}
      <div className="px-5 py-5 border-b border-gray-200 flex justify-between">
        <h2 className="text-base font-bold text-blue-900 ">
          Recent Transfers
        </h2>
        <div className="px-5 border-t border-gray-200">
            <button
            className="
                flex
                items-center
                gap-2
                text-sm
                font-medium
                text-blue-800 cursor-pointer
                transition
            "
            >
            View all
            <ArrowRight size={16} />
            </button>
        </div>
      </div>

      {/* Table */}
      <div className="max-h-[360px] overflow-x-auto scrollbar-none">
        <table className="w-full">

          {/* Table Header */}
          <thead>
            <tr className="border-b border-gray-200">
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-700">
                TR No.
              </th>

              <th className="px-5 py-3 text-left text-xs font-medium text-gray-700 flex gap-1 justify-center items-center">
                From <span><ArrowRight size={15}/></span> To
              </th>

              <th className="px-5 py-3 text-left text-xs font-medium text-gray-700">
                Date
              </th>

              <th className="px-5 py-3 text-left text-xs font-medium text-gray-700">
                Status
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody>
            {orders.map((order) => (
              <tr
                key={order.id}
                className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition"
              >

                {/* Order ID */}
                <td className="px-5 py-3.5 text-sm font-medium text-indigo-700">
                  {order.id}
                </td>

                {/* Customer */}
                <td className="px-5 py-3.5 text-sm text-gray-700">
                  {order.customer}
                </td>

                {/* Date */}
                <td className="px-5 py-3.5 text-sm text-gray-600">
                  {order.date}
                </td>

                {/* Status */}
                <td className="px-5 py-3.5">
                  <span
                    className={`
                      inline-flex
                      items-center
                      px-2.5
                      py-1
                      rounded-md
                      text-xs
                      font-medium
                      ${statusStyle[order.status]}
                    `}
                  >
                    {order.status}
                  </span>
                </td>

                

              </tr>
            ))}
          </tbody>

        </table>
      </div>

      {/* Footer */}
      

    </div>
  );
}

export default RecentOrder;