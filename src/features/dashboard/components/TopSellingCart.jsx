import React from "react";
import useTopSellingProducts from "../hook/useTopSellingProducts";

const FALLBACK_IMG = "/src/assets/Images/com.png";

function TopSellingSkeleton({ count = 5 }) {
  return (
    <div
      className="mt-2 space-y-3"
      aria-busy="true"
      aria-label="Loading top selling products"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex justify-between items-center border-b-gray-200 border-b pb-3"
        >
          <div className="flex gap-3 items-center">
            <div className="w-10 h-10 bg-gray-200 animate-pulse rounded shrink-0" />
            <div className="space-y-1.5">
              <div className="h-4 w-32 bg-gray-200 animate-pulse rounded" />
              <div className="h-3 w-16 bg-gray-100 animate-pulse rounded" />
            </div>
          </div>
          <div className="h-4 w-16 bg-gray-200 animate-pulse rounded shrink-0" />
        </div>
      ))}
    </div>
  );
}

function TopSellingCart({ limit = 5, sortBy = "qty", dateFrom = "", dateTo = "" }) {
  const { topProducts, isLoading, isError } = useTopSellingProducts({
    limit,
    sortBy,
    dateFrom,
    dateTo,
  });

  return (
    <div className="border border-gray-200 rounded-lg p-5 shadow-lg px-5 bg-white h-[385px] overflow-y-auto">
      <div className="flex items-center justify-between">
        <h1 className="font-medium">Top Selling Products</h1>
        <span className="text-xs text-gray-400">
          {sortBy === "revenue" ? "By Revenue" : "By Qty"}
        </span>
      </div>

      {isLoading ? (
        <TopSellingSkeleton count={limit} />
      ) : isError ? (
        <p className="text-sm text-red-500 mt-4 text-center">
          មិនអាចទាញទិន្នន័យផលិតផលលក់ដាច់បានទេ។
        </p>
      ) : topProducts.length === 0 ? (
        <p className="text-sm text-gray-400 mt-4 text-center">
          មិនទាន់មានទិន្នន័យការលក់នៅឡើយទេ។
        </p>
      ) : (
        topProducts.map((item) => (
          <div
            key={item.id}
            className="flex justify-between mt-2 border-b-gray-200 border-b pb-3 last:border-b-0"
          >
            <div className="flex gap-3 justify-center items-center min-w-0">
              <div className="shrink-0">
                <img
                  src={item.image || FALLBACK_IMG}
                  className="w-10 h-10 object-cover rounded"
                  alt={item.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = FALLBACK_IMG;
                  }}
                />
              </div>
              <div className="min-w-0">
                <h1 className="font-medium truncate">{item.name}</h1>
                <p className="text-xs text-gray-500">Sold: {item.qtySold}</p>
              </div>
            </div>
            <div className="flex justify-center items-center shrink-0">
              <p className="font-medium">
                $
                {Number(item.revenue || 0).toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default TopSellingCart;