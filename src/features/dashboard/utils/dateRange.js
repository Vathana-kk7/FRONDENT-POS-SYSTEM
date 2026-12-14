function parseDate(value) {
  if (!value) return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : new Date(value.getTime());
  }

  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value));
  const date = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateParam(value) {
  const date = parseDate(value);
  if (!date) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isDateInRange(value, dateFrom = "", dateTo = "") {
  if (!dateFrom && !dateTo) return true;

  const date = parseDate(value);
  if (!date) return false;

  const start = parseDate(dateFrom);
  if (start) {
    start.setHours(0, 0, 0, 0);
    if (date < start) return false;
  }

  const end = parseDate(dateTo);
  if (end) {
    end.setHours(0, 0, 0, 0);
    end.setDate(end.getDate() + 1);
    if (date >= end) return false;
  }

  return true;
}

export function filterSalesByDateRange(sales, dateFrom = "", dateTo = "") {
  if (!Array.isArray(sales)) return [];
  if (!dateFrom && !dateTo) return sales;

  return sales.filter((sale) => {
    const saleDate =
      sale?.createdAt ??
      sale?.created_at ??
      sale?.date ??
      sale?.orderDate ??
      sale?.sale_date;
    return isDateInRange(saleDate, dateFrom, dateTo);
  });
}
