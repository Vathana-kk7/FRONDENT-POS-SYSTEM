import React from 'react'

function ImformationTransferRequest({ transfers = [] }) {
  const totals = new Map();
  transfers.forEach((transfer) => {
    const requester = transfer.requester?.name;
    if (!requester) return;
    totals.set(requester, (totals.get(requester) ?? 0) + 1);
  });
  const total = transfers.length;
  const cart = Array.from(totals, ([location, totalTransfers]) => ({
    location,
    totalTransfers,
    percentage: total ? `${((totalTransfers / total) * 100).toFixed(1)}%` : "0%",
  })).sort((a, b) => b.totalTransfers - a.totalTransfers);
  return (
    <div className='px-5 p-5 rounded-lg shadow-lg border border-gray-200'>
        <h1 className='font-bold text-md text-blue-900 mb-5'>Transfer by Requester</h1>
        <div className='max-h-[300px]  overflow-x-auto scrollbar-none'>
            <table className="w-full  text-gray-800">
                <thead className="sticky top-0 z-40 text-sm">
                    <tr className="border-b border-gray-200 bg-gray-100 text-left text-blue-700">
                        <th className="px-5 py-3 font-semibold">Reqested By</th>
                        <th className="py-3 font-semibold pr-5">Total</th>
                        <th className="py-3 font-semibold">Percentage</th>
                    </tr>
                </thead>

                <tbody className="font-semibold w-full ">
                    {cart.map((item)=>(
                        <tr key={item.id} className="border-b border-gray-100 text-blue-900 hover:bg-gray-100 hover:scale-x-105 transition-all">
                            <td className="px-5 py-2 text-sm">{item.location}</td>
                            <td className="px-5 py-2">{item.totalTransfers}</td>
                           <td className="px-5 py-2">
                                <div className="flex items-center gap-2">
                                    <span>{item.percentage}</span>

                                    <div className="w-[70px] h-[4px] rounded-full bg-gray-200 overflow-hidden">
                                        <div
                                            className="h-full rounded-full bg-blue-600"
                                            style={{ width: item.percentage }}
                                        ></div>
                                    </div>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
                
            </table>
        </div>
        <div className="w-full overflow-hidden">
            <table className="w-full text-gray-800">
                <tfoot className="font-semibold">
                        <tr className="border-t border-gray-200" >
                            <td className="px-5 py-2">Total</td>
                            <td className="px-5 pl-26 py-2">{total}</td>
                            <td className="px-5 py-2">{total ? "100%" : "0%"}</td>
                        </tr>
                    </tfoot>
            </table>
        </div>
    </div>
  )
}

export default ImformationTransferRequest