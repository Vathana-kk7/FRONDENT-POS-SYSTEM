import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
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
  if (x == null || y == null || Number.isNaN(Number(x)) || Number.isNaN(Number(y))) {
    return null;
  }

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

function ChartSkeleton() {
  return (
    <Box sx={{ width: "100%", minWidth: 0, height: 300, py: 1, overflow: "hidden" }}>
      <Skeleton variant="text" width={120} height={24} sx={{ mx: "auto", mb: 1 }} />
      <Skeleton
        variant="rectangular"
        width="100%"
        height={225}
        sx={{ borderRadius: 2, maxWidth: "100%" }}
      />
      <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1, px: 2 }}>
        {Array.from({ length: 6 }).map((_, idx) => (
          <Skeleton key={idx} variant="text" width={36} height={20} />
        ))}
      </Box>
    </Box>
  );
}

export default function CustomLabelChart({
  xLabels = DEFAULT_X_LABELS,
  pData = DEFAULT_P_DATA,
  seriesLabel = "Total Sales ($)",
  isLoading = false,
}) {
  if (isLoading) {
    return <ChartSkeleton />;
  }

  const safeXLabels = Array.isArray(xLabels) && xLabels.length > 0 ? xLabels : DEFAULT_X_LABELS;
  const safeData =
    Array.isArray(pData) && pData.length > 0
      ? pData.map((v) => (Number.isFinite(Number(v)) ? Number(v) : 0))
      : DEFAULT_P_DATA;

  return (
    <Box
      sx={{
        width: "100%",
        minWidth: 0,
        maxWidth: "100%",
        height: 300,
        overflow: "hidden",
      }}
    >
      <LineChart
        series={[
          {
            data: safeData,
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
            data: safeXLabels,
          },
        ]}
        yAxis={[
          {
            width: 55,
            valueFormatter: (val) => formatCompactMoney(val),
          },
        ]}
        margin={{ top: 24, right: 16, bottom: 24, left: 8 }}
        slots={{
          mark: CustomMark,
        }}
        slotProps={{
          mark: { seriesData: safeData },
        }}
      />
    </Box>
  );
}