import { useMemo } from 'react';
import useGetAllSales from '../../sale/hook/useGetAllSales';
import { filterSalesByDateRange } from '../utils/dateRange';

const PAYMENT_META = {
  cash: { label: 'Cash', color: '#3520B8' },
  card: { label: 'Card', color: '#1769D5' },
  mobile_money: { label: 'Mobile Money', color: '#FF9800' },
  bank_transfer: { label: 'Bank Transfer', color: '#12A879' },
};

export default function useSalePayment(params = {}) {
  const {
    page = 1,
    perPage = 100,
    search = '',
    dateFrom = '',
    dateTo = '',
    paymentStatus = '',
  } = params;

  const query = useGetAllSales({
    page,
    perPage,
    search,
    dateFrom,
    dateTo,
    paymentStatus,
  });

  const rawSales = useMemo(
    () => filterSalesByDateRange(query.data?.data?.data, dateFrom, dateTo),
    [query.data, dateFrom, dateTo]
  );

  const data = useMemo(() => {
    const salesList = rawSales;
    if (!Array.isArray(salesList) || salesList.length === 0) {
      return [];
    }

    const totalsByMethod = {};
    let grandTotal = 0;

    salesList.forEach((sale) => {
      if (sale.status === 'cancelled') return;

      const methodKey = String(sale.payment_method || 'other')
        .trim()
        .toLowerCase();
      const amount = Number(sale.total ?? sale.amount_paid ?? 0);

      totalsByMethod[methodKey] = (totalsByMethod[methodKey] || 0) + amount;
      grandTotal += amount;
    });

    if (grandTotal <= 0) return [];

    return Object.entries(totalsByMethod).map(([methodKey, amount], index) => {
      const meta = PAYMENT_META[methodKey] || {
        label:
          methodKey
            .replace(/_/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase()) || `Method ${index + 1}`,
        color: '#64748B',
      };

      return {
        label: meta.label,
        value: Math.round((amount / grandTotal) * 100),
        amount,
        color: meta.color,
      };
    });
  }, [rawSales]);

  return {
    ...query,
    data,
    rawSales,
  };
}