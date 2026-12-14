import React, { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useGetAllProduct from "../../product/hook/useGetAllProduct";

const FALLBACK_IMG = "/src/assets/Images/com.png";
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_BACKEND_URL ||
  "http://localhost:8000";

function resolveProductImage(rawImage) {
  if (!rawImage || typeof rawImage !== "string") return FALLBACK_IMG;
  const trimmed = rawImage.trim();
  if (!trimmed) return FALLBACK_IMG;

  // បើជា URL ពេញស្រាប់ (http/https) ឬ base64
  if (/^(https?:\/\/|data:image\/)/i.test(trimmed)) {
    return trimmed;
  }

  const base = API_BASE_URL.replace(/\/+$/, "");
  const cleanPath = trimmed.replace(/^\/+/, "");

  // បើមាន 'storage/' ឬ 'uploads/' ឬ 'images/' រួចហើយ
  if (/^(storage|uploads|images)\//i.test(cleanPath)) {
    return `${base}/${cleanPath}`;
  }

  // បើមាន 'public/' ខាងមុខ
  if (/^public\//i.test(cleanPath)) {
    return `${base}/${cleanPath.replace(/^public\//i, "")}`;
  }

  // ករណីទូទៅរបស់ Laravel storage (ឧទាហរណ៍: "products/abc.jpg")
  return `${base}/storage/${cleanPath}`;
}

function extractProducts(query) {
  const list = query?.data?.data?.data;
  if (Array.isArray(list)) return list;
  if (Array.isArray(query?.data?.data)) return query.data.data;
  if (Array.isArray(query?.data)) return query.data;
  return [];
}

function LowStockSkeleton({ rows = 5 }) {
  return (
    <div className="mt-2 space-y-2" aria-busy="true">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="flex justify-between items-center mt-2 border-b-gray-200 border-b pb-3 last:border-b-0"
        >
          <div className="flex gap-3 items-center min-w-0">
            <div className="w-10 h-10 rounded bg-gray-200 animate-pulse shrink-0" />
            <div className="space-y-1.5">
              <div className="h-4 w-28 bg-gray-200 animate-pulse rounded" />
              <div className="h-3 w-20 bg-gray-100 animate-pulse rounded" />
            </div>
          </div>
          <div className="h-4 w-16 bg-gray-200 animate-pulse rounded shrink-0" />
        </div>
      ))}
    </div>
  );
}

function LowStock({ limit = 5, threshold = 10, viewAllPath = "/products" }) {
  const navigate = useNavigate();
  const { query } = useGetAllProduct();

  const isLoading = Boolean(query?.isLoading || query?.isPending);
  const isError = Boolean(query?.isError);

  const lowStockProducts = useMemo(() => {
    const products = extractProducts(query);

    return products
      .filter((p) => {
        if (!p || typeof p !== "object") return false;
        const stock = Number(p?.stock_qty ?? p?.quantity ?? p?.stock ?? 0);
        const minStock = Number(
          p?.low_stock_alert ?? p?.alert_qty ?? p?.reorder_level ?? threshold
        );
        return Number.isFinite(stock) && stock <= minStock;
      })
      .sort((a, b) => {
        const stockA = Number(a?.stock_qty ?? a?.quantity ?? a?.stock ?? 0);
        const stockB = Number(b?.stock_qty ?? b?.quantity ?? b?.stock ?? 0);
        return stockA - stockB;
      })
      .slice(0, limit);
  }, [query, limit, threshold]);

  return (
    <div className="border border-gray-200 rounded-lg p-5 shadow-lg bg-white">
      <div className="flex gap-2 justify-between items-center">
        <div>
          <h1 className="font-medium text-gray-900">Low Stock Product</h1>
        </div>
        <button
          type="button"
          onClick={() => navigate(viewAllPath)}
          className="flex gap-1.5 text-blue-800 justify-center items-center cursor-pointer font-medium text-sm hover:underline"
        >
          <span>View all</span>
          <ArrowRight size={15} className="text-blue-800" />
        </button>
      </div>

      {isLoading ? (
        <LowStockSkeleton rows={limit} />
      ) : isError ? (
        <p className="text-sm text-red-500 py-8 text-center">
          មិនអាចទាញទិន្នន័យ Low Stock Product បានទេ។
        </p>
      ) : lowStockProducts.length === 0 ? (
        <p className="text-sm text-gray-400 py-8 text-center">
          មិនមានផលិតផលជិតអស់ស្តុកទេ។
        </p>
      ) : (
        lowStockProducts.map((product) => {
          const stockQty = Number(product?.stock_qty ?? product?.quantity ?? 0);
          const price = Number(
            product?.cost_price ?? product?.price ?? product?.selling_price ?? 0
          );
          const sku = product?.sku ?? product?.code ?? `PRD-${product?.id}`;
          const rawImage =
            product?.image ??
            product?.image_url ??
            product?.thumbnail ??
            product?.photo ??
            "";
          const imgSrc = resolveProductImage(rawImage);

          return (
            <div
              key={product.id ?? sku}
              className="flex justify-between mt-2 border-b-gray-200 border-b pb-3 last:border-b-0"
            >
              <div className="flex gap-3 justify-center items-center min-w-0">
                <div>
                  <img
                    src={imgSrc}
                    className="w-10 h-10 object-cover rounded shrink-0"
                    alt={product?.name || "Product"}
                    onError={(e) => {
                      if (e.currentTarget.src !== window.location.origin + FALLBACK_IMG) {
                        e.currentTarget.src = FALLBACK_IMG;
                      }
                    }}
                  />
                </div>
                <div className="min-w-0">
                  <h1 className="font-medium text-gray-800 truncate">
                    {product?.name}
                  </h1>
                  <p className="text-sm text-gray-600">
                    SKU: {sku} · Stock: {stockQty}
                  </p>
                </div>
              </div>
              <div className="flex justify-center items-center shrink-0">
                <p className="font-medium text-gray-800">
                  ${price.toFixed(2)}
                </p>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

export default LowStock;