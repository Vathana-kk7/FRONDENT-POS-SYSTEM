import { useQuery } from "@tanstack/react-query";
import invoiceService from "../service/invoiceService";

export default function useGetInvoicePayments(id) {
  return useQuery({
    queryKey: ["invoice", id, "payments"],
    queryFn: () => invoiceService.getPayments(id),
    enabled: Boolean(id),
  });
}
