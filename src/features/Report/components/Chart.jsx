import Box from '@mui/material/Box';
import { LineChart } from '@mui/x-charts/LineChart';

const margin = { right: 24 };
export default function CustomLineMarks({ transfers = [] }) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    return date;
  });
  const uData = days.map((day) => transfers.filter((transfer) => {
    const created = transfer.created_at ? new Date(transfer.created_at) : null;
    return created && created.toDateString() === day.toDateString();
  }).reduce((sum, transfer) => sum + (transfer.items ?? []).reduce(
    (itemsSum, item) => itemsSum + Number(item.quantity ?? 0),
    0,
  ), 0));
  const pData = days.map((day) => transfers.filter((transfer) => {
    const created = transfer.created_at ? new Date(transfer.created_at) : null;
    return created
      && created.toDateString() === day.toDateString()
      && transfer.status === "Completed";
  }).length);
  const xLabels = days.map((day) => day.toLocaleDateString(undefined, { month: "short", day: "numeric" }));
  return (
    <div className='border border-gray-200 rounded-lg p-5 shadow-lg '>
        <h2 className="mb-2 text-md font-semibold">
        Transfer Trends
      </h2>
        <Box sx={{ width: '100%', height: 300 }}>
            <LineChart
                series={[
                {
                    data: pData,
                    label: 'Completed transfers',
                    shape: 'cross',
                    showMark: ({ index }) => index % 2 === 0,
                },
                {
                    data: uData,
                    label: 'Items transferred',
                    shape: 'diamond',
                    showMark: ({ index }) => index % 2 === 0,
                },
                ]}
                xAxis={[{ scaleType: 'point', data: xLabels, height: 28 }]}
                yAxis={[{ width: 50 }]}
                margin={margin}
            />
            </Box>
    </div>
  );
}
