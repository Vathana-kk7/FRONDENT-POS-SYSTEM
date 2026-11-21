import { useQuery } from "@tanstack/react-query";
import invoiceService from "../service/invoiceService";

export default function useGetInvoiceById(id) {
  return useQuery({
    queryKey: ["invoice", id],
    queryFn: () => invoiceService.getById(id),
    enabled: Boolean(id),
  });
}
