import { useMemo } from "react";
import useGetAllSales from "../../sale/hook/useGetAllSales";
import useGetAllProduct from "../../product/hook/useGetAllProduct"; // កែ path ឱ្យត្រូវនឹងគម្រោងអ្នក
import { filterSalesByDateRange } from "../utils/dateRange";

const EXCLUDED_STATUSES = ["cancelled", "canceled", "void", "refunded"];
const FALLBACK_IMG = "/src/assets/Images/com.png";
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_BACKEND_URL ||
  "http://localhost:8000";

function resolveImageUrl(rawImage) {
  if (!rawImage || typeof rawImage !== "string") return "";
  const trimmed = rawImage.trim();
  if (!trimmed) return "";

  if (/^(https?:\/\/|data:image\/|blob:)/i.test(trimmed)) {
    return trimmed;
  }

  const base = API_BASE_URL.replace(/\/+$/, "");
  const cleanPath = trimmed.replace(/^\/+/, "");

  if (/^(storage|uploads|images)\//i.test(cleanPath)) {
    return `${base}/${cleanPath}`;
  }
  if (/^public\//i.test(cleanPath)) {
    return `${base}/${cleanPath.replace(/^public\//i, "")}`;
  }

  return `${base}/storage/${cleanPath}`;
}

function extractSaleItems(sale) {
  if (Array.isArray(sale?.items)) return sale.items;
  if (Array.isArray(sale?.sale_items)) return sale.sale_items;
  if (Array.isArray(sale?.saleItems)) return sale.saleItems;
  if (Array.isArray(sale?.details)) return sale.details;
  if (Array.isArray(sale?.order_items)) return sale.order_items;
  if (Array.isArray(sale?.products)) return sale.products;
  return [];
}

function extractProductsList(productResult) {
  const query = productResult?.query ?? productResult;
  const list = query?.data?.data?.data;
  if (Array.isArray(list)) return list;
  if (Array.isArray(query?.data?.data)) return query.data.data;
  if (Array.isArray(query?.data)) return query.data;
  if (Array.isArray(productResult?.data?.data?.data)) {
    return productResult.data.data.data;
  }
  if (Array.isArray(productResult?.data)) return productResult.data;
  if (Array.isArray(productResult)) return productResult;
  return [];
}

export function useTopSellingProducts({
  limit = 5,
  sortBy = "qty",
  dateFrom = "",
  dateTo = "",
} = {}) {
  const salesResult = useGetAllSales({ perPage: 100, dateFrom, dateTo });
  const productResult = useGetAllProduct();

  const response = salesResult?.data;
  const isLoading = Boolean(
    salesResult?.isLoading ||
      productResult?.query?.isLoading ||
      productResult?.isLoading
  );
  const isError = Boolean(salesResult?.isError);
  const error = salesResult?.error;

  const topProducts = useMemo(() => {
    const productsList = extractProductsList(productResult);

    const imageById = new Map();
    const imageBySku = new Map();
    const imageByName = new Map();

    productsList.forEach((p) => {
      if (!p || typeof p !== "object") return;
      const rawImg =
        p?.image ??
        p?.image_url ??
        p?.image_path ??
        p?.thumbnail ??
        p?.photo ??
        "";
      const resolved = resolveImageUrl(rawImg);
      if (!resolved) return;

      if (p?.id !== undefined && p?.id !== null) {
        imageById.set(String(p.id), resolved);
      }
      if (p?.sku) {
        imageBySku.set(String(p.sku).trim().toLowerCase(), resolved);
      }
      if (p?.name) {
        imageByName.set(String(p.name).trim().toLowerCase(), resolved);
      }
    });

    const sales = Array.isArray(response?.data?.data)
      ? response.data.data
      : Array.isArray(response?.data)
      ? response.data
      : Array.isArray(response)
      ? response
      : [];
    const rawSales = filterSalesByDateRange(sales, dateFrom, dateTo);

    const productMap = new Map();

    rawSales.forEach((sale) => {
      if (!sale || typeof sale !== "object") return;

      const status = String(
        sale?.status ?? sale?.payment_status ?? ""
      ).toLowerCase();
      if (EXCLUDED_STATUSES.includes(status)) return;

      const items = extractSaleItems(sale);

      items.forEach((item) => {
        if (!item || typeof item !== "object") return;

        const product = item?.product ?? item;
        const rawProductId =
          item?.product_id ??
          item?.productId ??
          item?.pivot?.product_id ??
          product?.id ??
          null;

        const name =
          product?.name ??
          product?.title ??
          item?.product_name ??
          item?.name ??
          "Unknown Product";

        const sku = product?.sku ?? item?.sku ?? "";
        const fallbackKey = sku || name;
        if (!rawProductId && !fallbackKey) return;

        const key = String(rawProductId ?? fallbackKey);
        const qty = Number(
          item?.quantity ??
            item?.qty ??
            item?.pivot?.quantity ??
            item?.pivot?.qty ??
            0
        );
        const unitPrice = Number(
          item?.price ?? item?.unit_price ?? item?.unitPrice ?? product?.price ?? 0
        );
        const lineTotal = Number(
          item?.total ??
            item?.subtotal ??
            item?.sub_total ??
            item?.line_total ??
            (Number.isFinite(qty) && Number.isFinite(unitPrice)
              ? qty * unitPrice
              : 0)
        );

        const safeQty = Number.isFinite(qty) ? qty : 0;
        const safeRevenue = Number.isFinite(lineTotal) ? lineTotal : 0;

        const directRawImg =
          product?.image ??
          product?.image_url ??
          product?.image_path ??
          product?.thumbnail ??
          item?.image ??
          "";

        const resolvedImage =
          (rawProductId !== null && rawProductId !== undefined
            ? imageById.get(String(rawProductId))
            : null) ||
          (sku ? imageBySku.get(String(sku).trim().toLowerCase()) : null) ||
          imageByName.get(String(name).trim().toLowerCase()) ||
          resolveImageUrl(directRawImg) ||
          "";

        const existing = productMap.get(key) || {
          id: key,
          name,
          image: "",
          qtySold: 0,
          revenue: 0,
        };

        existing.qtySold += safeQty;
        existing.revenue += safeRevenue;
        if (!existing.image && resolvedImage) {
          existing.image = resolvedImage;
        }

        productMap.set(key, existing);
      });
    });

    const sorted = Array.from(productMap.values())
      .map((item) => ({
        ...item,
        image: item.image || FALLBACK_IMG,
      }))
      .sort((a, b) => {
        if (sortBy === "revenue") {
          return b.revenue - a.revenue || b.qtySold - a.qtySold;
        }
        return b.qtySold - a.qtySold || b.revenue - a.revenue;
      });

    return sorted.slice(0, limit);
  }, [response, productResult, limit, sortBy, dateFrom, dateTo]);

  return {
    topProducts,
    isLoading,
    isError,
    error,
  };
}

export default useTopSellingProducts;