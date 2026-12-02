import Box from "@mui/material/Box";
import { LineChart } from "@mui/x-charts/LineChart";

const DEFAULT_X_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const DEFAULT_P_DATA = Array(12).fill(0);

function formatCompactMoney(value) {
  const num = Number(value) || 0;
  if (Math.abs(num) >= 1_000_000) {
    return `$${(num / 1_000_000).toFixed(1)}M`;
  }
  if (Math.abs(num) >= 1_000) {
    return `$${(num / 1_000).toFixed(1)}k`;
  }
  return `$${num.toLocaleString()}`;
}

function CustomMark(props) {
  const { x, y, color, dataIndex, seriesData = [] } = props;
  const value = Number(seriesData[dataIndex] ?? 0);

  return (
    <g>
      <circle cx={x} cy={y} r={4} fill={color || "#2563eb"} />
      {value > 0 && (
        <text
          x={x}
          y={Number(y) - 12}
          style={{
            textAnchor: "middle",
            dominantBaseline: "auto",
            fill: color || "#374151",
            fontWeight: "600",
            fontSize: 11,
          }}
        >
          {formatCompactMoney(value)}
        </text>
      )}
    </g>
  );
}

export default function CustomLabelChart({
  xLabels = DEFAULT_X_LABELS,
  pData = DEFAULT_P_DATA,
  seriesLabel = "Total Sales ($)",
}) {
  return (
    <Box sx={{ width: "100%", height: 300 }}>
      <LineChart
        series={[
          {
            data: pData,
            label: seriesLabel,
            showMark: true,
            valueFormatter: (val) =>
              `$${Number(val ?? 0).toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`,
          },
        ]}
        xAxis={[
          {
            scaleType: "point",
            data: xLabels,
          },
        ]}
        yAxis={[
          {
            width: 65,
            valueFormatter: (val) => formatCompactMoney(val),
          },
        ]}
        margin={{ top: 24, right: 24, bottom: 20, left: 10 }}
        slots={{
          mark: CustomMark,
        }}
        slotProps={{
          mark: { seriesData: pData },
        }}
      />
    </Box>
  );
}