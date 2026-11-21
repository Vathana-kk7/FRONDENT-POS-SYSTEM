import { useQuery } from "@tanstack/react-query";
import invoiceService from "../service/invoiceService";

export default function useGetInvoiceTimeline(id) {
  return useQuery({
    queryKey: ["invoice", id, "timeline"],
    queryFn: () => invoiceService.getTimeline(id),
    enabled: Boolean(id),
  });
}
