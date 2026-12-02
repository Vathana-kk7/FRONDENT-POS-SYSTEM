import { useMemo } from "react";
import useGetAllSales from "../../sale/hook/useGetAllSales"; // កែ path ឱ្យត្រូវនឹងគម្រោងអ្នក

const EXCLUDED_STATUSES = ["cancelled", "canceled", "void", "refunded"];

function extractSaleItems(sale) {
  if (Array.isArray(sale?.items)) return sale.items;
  if (Array.isArray(sale?.sale_items)) return sale.sale_items;
  if (Array.isArray(sale?.saleItems)) return sale.saleItems;
  if (Array.isArray(sale?.details)) return sale.details;
  if (Array.isArray(sale?.order_items)) return sale.order_items;
  if (Array.isArray(sale?.products)) return sale.products;
  return [];
}

export function useTopSellingProducts({ limit = 5, sortBy = "qty" } = {}) {
  const { data: response, isLoading, isError, error } = useGetAllSales();

  const topProducts = useMemo(() => {
    const rawSales = Array.isArray(response?.data?.data)
      ? response.data.data
      : Array.isArray(response?.data)
      ? response.data
      : Array.isArray(response)
      ? response
      : [];

    const productMap = new Map();

    rawSales.forEach((sale) => {
      if (!sale || typeof sale !== "object") return;

      const status = String(sale?.status ?? sale?.payment_status ?? "").toLowerCase();
      if (EXCLUDED_STATUSES.includes(status)) return;

      const items = extractSaleItems(sale);

      items.forEach((item) => {
        if (!item || typeof item !== "object") return;

        const product = item?.product ?? item;
        const productId =
          item?.product_id ??
          item?.productId ??
          product?.id ??
          product?.sku ??
          product?.name ??
          item?.name;

        const name =
          product?.name ??
          product?.title ??
          item?.product_name ??
          item?.name ??
          "Unknown Product";

        if (!productId && !name) return;

        const key = String(productId ?? name);
        const qty = Number(
          item?.quantity ?? item?.qty ?? item?.pivot?.quantity ?? item?.pivot?.qty ?? 0
        );
        const unitPrice = Number(
          item?.price ?? item?.unit_price ?? item?.unitPrice ?? product?.price ?? 0
        );
        const lineTotal = Number(
          item?.total ??
            item?.subtotal ??
            item?.sub_total ??
            item?.line_total ??
            (Number.isFinite(qty) && Number.isFinite(unitPrice) ? qty * unitPrice : 0)
        );

        const safeQty = Number.isFinite(qty) ? qty : 0;
        const safeRevenue = Number.isFinite(lineTotal) ? lineTotal : 0;

        const image =
          product?.image ??
          product?.image_url ??
          product?.thumbnail ??
          item?.image ??
          "";

        const existing = productMap.get(key) || {
          id: key,
          name,
          image,
          qtySold: 0,
          revenue: 0,
        };

        existing.qtySold += safeQty;
        existing.revenue += safeRevenue;
        if (!existing.image && image) {
          existing.image = image;
        }

        productMap.set(key, existing);
      });
    });

    const sorted = Array.from(productMap.values()).sort((a, b) => {
      if (sortBy === "revenue") {
        return b.revenue - a.revenue || b.qtySold - a.qtySold;
      }
      return b.qtySold - a.qtySold || b.revenue - a.revenue;
    });

    return sorted.slice(0, limit);
  }, [response, limit, sortBy]);

  return {
    topProducts,
    isLoading,
    isError,
    error,
  };
}

export default useTopSellingProducts;