import { useQuery } from "@tanstack/react-query";
import invoiceService from "../service/invoiceService";

export default function useGetAllInvoices(params) {
  return useQuery({
    queryKey: ["invoices", params],
    queryFn: () => invoiceService.getAll(params),
    placeholderData: (previousData) => previousData,
  });
}
