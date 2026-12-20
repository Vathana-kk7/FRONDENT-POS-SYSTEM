import { Download } from 'lucide-react'
import { useState } from 'react'
import DatePicker from '../../../components/common/DatePicker'
import { closestCenter, DndContext } from '@dnd-kit/core'
import { ReportsCards } from '../data/ReportData'
import { arrayMove, rectSortingStrategy, SortableContext } from '@dnd-kit/sortable'
import SortableCard from '../components/SortableCard'
import { useReportLayout } from '../../../context/ReportLayoutContext'
import { useStockTransfers, useStockTransferStats } from '../../StockTransfer/hook/useStockTransfers'
import { exportTransfers } from '../../StockTransfer/service/transferUtils'
import { showToast } from '../../../utils/toast'
import CustomLineMarks from '../components/Chart'
import TrasferStatus from '../components/TrasferStatus'
import TopLocationsByTransfers from '../components/TopLocationsByTransfers'
import ImformationTransfer from '../components/ImformationTransfer'
import ImformationTransferRequest from '../components/ImformationTransferRequest'
import RecentOrder from '../components/RecentOrder'

function Report() {
  const {Showdrag}=useReportLayout();
  const [orderedCards, setOrderedCards] = useState(ReportsCards);
  const [selectedDate, setSelectedDate] = useState(null);
  const statsQuery = useStockTransferStats();
  const dateFilter = selectedDate
    ? {
        date_from: `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(selectedDate.getDate()).padStart(2, "0")}`,
        date_to: `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(selectedDate.getDate()).padStart(2, "0")}`,
      }
    : {};
  const transfersQuery = useStockTransfers({ ...dateFilter, per_page: 100 });
  const allTransfers = transfersQuery.data?.data ?? [];
  const transfers = selectedDate
    ? allTransfers.filter((transfer) => {
        const created = transfer.created_at ? new Date(transfer.created_at) : null;
        return created && created.toDateString() === selectedDate.toDateString();
      })
    : allTransfers;

  function handleDragEnd(event) {
     const { active, over } = event;
     if (!over) return;
     if (active.id !== over.id) {
       setOrderedCards((prev) => {
         const oldIndex = prev.findIndex((item) => item.id === active.id);
         const newIndex = prev.findIndex((item) => item.id === over.id);
         if (oldIndex === -1 || newIndex === -1) return prev;
         return arrayMove(prev, oldIndex, newIndex);
       });
     }
   }

  function handleExport() {
    if (!exportTransfers(transfers)) {
      showToast("There are no transfer records to export.", "error");
    }
  }

  const stats = statsQuery.data ?? {};
  const totalItems = transfers.reduce(
    (sum, transfer) => sum + (transfer.items ?? []).reduce(
      (itemSum, item) => itemSum + Number(item.quantity ?? 0),
      0,
    ),
    0,
  );
  const locations = new Set(
    transfers.flatMap((transfer) => [
      transfer.source_warehouse?.name,
      transfer.destination_warehouse?.name,
    ].filter(Boolean)),
  );
  const completedDurations = transfers
    .filter((transfer) => transfer.dispatched_at && transfer.completed_at)
    .map((transfer) => (
      new Date(transfer.completed_at).getTime()
      - new Date(transfer.dispatched_at).getTime()
    ))
    .filter((duration) => Number.isFinite(duration) && duration >= 0);
  const averageHours = completedDurations.length
    ? completedDurations.reduce((sum, duration) => sum + duration, 0) / completedDurations.length / 3600000
    : 0;
  const transferValue = transfers.reduce(
    (sum, transfer) => sum + (transfer.items ?? []).reduce(
      (itemSum, item) => itemSum + (
        Number(item.quantity ?? 0)
        * Number(item.product?.selling_price ?? item.product?.price ?? item.product?.cost ?? 0)
      ),
      0,
    ),
    0,
  );
  const displayCards = orderedCards.map((card) => {
    const values = {
      1: transfers.length,
      2: transfers.filter((transfer) => transfer.status === "Completed").length,
      3: transfers.filter((transfer) => transfer.status === "Partially Fulfilled" || transfer.status === "Partially fulfilled").length,
      4: transfers.filter((transfer) => transfer.status === "Cancelled").length,
      5: totalItems,
      6: locations.size,
      7: averageHours ? `${averageHours.toFixed(1)}h` : "0h",
      8: transferValue.toLocaleString(undefined, { style: "currency", currency: "USD" }),
    };
    return { ...card, value: values[card.id] ?? 0 };
  });
  return (
    <div className='px-5'>
        <div className='flex justify-between'>
          <div>
              <div className=''>
                <h1 className='font-medium text-xl'>Reports </h1>
                <p className='text-sm text-gray-600 text-shadow-2xs'>Analyze your stock transfer activities and performance</p>
              </div>
          </div>
          <div className="flex gap-3">

            {/* Download + Dropdown */}
            
              
              <DatePicker value={selectedDate} onChange={setSelectedDate}/>
            {/* Export */}
              <button type="button" onClick={handleExport} className="h-10 px-6 border border-gray-200 active:scale-x-104 rounded-lg flex items-center justify-center gap-3 text-gray-700 cursor-pointer hover:bg-gray-50 transition">
                <Download size={16} />
                <span>Export Reports</span>
              </button>
          </div>
        </div>
        {/* Cart */}
        <DndContext
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={orderedCards}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mt-5">
  
              {displayCards.map((card) => (
                <SortableCard
                  key={card.id}
                  card={card}
                  disabled={!Showdrag}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
        {(statsQuery.isError || transfersQuery.isError) && (
          <p className="mt-3 text-sm text-red-600">Failed to load real report data.</p>
        )}
        <div className='mt-5 flex gap-5 w-[100%] h-[400px]'>
          <div className='w-[38%]'>
            <CustomLineMarks transfers={transfers}/>
          </div>
          <div className='w-[30%]'>
             <TrasferStatus stats={stats} transfers={transfers}/>
          </div>
          <div className='w-[31%] '>
              <TopLocationsByTransfers transfers={transfers}/>
          </div>
      </div>
        <div className='flex gap-5 w-[100%] h-[400px] mb-5'>
          <div className='w-[38%]'>
            {/* <CustomLineMarks/> */}
            <ImformationTransfer transfers={transfers}/>
          </div>
          <div className='w-[28.5%]'>
             <ImformationTransferRequest transfers={transfers}/>
          </div>
          <div className='w-[33.5%] '>
              {/* <RecntTransfer/> */}
              <RecentOrder transfers={transfers}/>
          </div>
      </div>

    </div>
  )
}

export default Report