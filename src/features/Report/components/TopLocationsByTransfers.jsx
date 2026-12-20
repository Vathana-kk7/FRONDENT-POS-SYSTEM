import { BarChart } from '@mui/x-charts/BarChart';

export default function TopLocationsByTransfers({ transfers = [] }) {
  const totals = new Map();
  transfers.forEach((transfer) => {
    [transfer.source_warehouse?.name, transfer.destination_warehouse?.name].forEach((name) => {
      if (name) totals.set(name, (totals.get(name) ?? 0) + 1);
    });
  });
  const dataset = Array.from(totals, ([location, transferCount]) => ({
    location,
    transfers: transferCount,
  })).sort((a, b) => b.transfers - a.transfers).slice(0, 6);
  return (
    <div className="w-full rounded-lg border border-gray-200 bg-white p-5 shadow-lg">
      
      <h2 className="mb-2 text-md font-semibold">
        Top Locations by Transfers
      </h2>

      <BarChart
        dataset={dataset}
        layout="horizontal"
        yAxis={[
          {
            scaleType: 'band',
            dataKey: 'location',
            tickLabelStyle: {
              fontSize: 11,
              fill: '#1e3a8a',
            },
          },
        ]}
        xAxis={[
          {
            min: 0,
            max: 8,
            tickNumber: 5,
            tickLabelStyle: {
              fontSize: 10,
              fill: '#64748b',
            },
          },
        ]}
        series={[
          {
            dataKey: 'transfers',
            label: 'Transfers',
            color: '#4f2ee8',
            barLabel: 'value',
          },
        ]}
        grid={{
          vertical: true,
        }}
        height={300}
        margin={{
          left: 0,
          right: 35,
          top: 10,
          bottom: 2,
        }}
         slotProps={{
          barLabel: {
            style: {
              fill: '#ffffff',
              fontWeight: 600,
              fontSize: 13,
            },
          },
        }}
        hideLegend
        borderRadius={0}
      />
    </div>
  );
}