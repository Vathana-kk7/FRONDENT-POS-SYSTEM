import { useMutation, useQueryClient } from "@tanstack/react-query";
import invoiceService from "../service/invoiceService";

export default function useInvoiceActions() {
  const queryClient = useQueryClient();
  const invalidateInvoice = async (id) => Promise.all([
    queryClient.invalidateQueries({ queryKey: ["invoices"] }),
    queryClient.invalidateQueries({ queryKey: ["invoice", id] }),
    queryClient.invalidateQueries({ queryKey: ["invoice", id, "payments"] }),
    queryClient.invalidateQueries({ queryKey: ["invoice", id, "timeline"] }),
  ]);
  const cancel = useMutation({
    mutationFn: ({ id, reason }) => invoiceService.cancel(id, { reason }),
    onSuccess: (_data, variables) => invalidateInvoice(variables.id),
  });
  const recordPayment = useMutation({
    mutationFn: ({ id, ...data }) => invoiceService.recordPayment(id, data),
    onSuccess: (_data, variables) => invalidateInvoice(variables.id),
  });

  return {
    cancelInvoice: cancel.mutateAsync,
    recordInvoicePayment: recordPayment.mutateAsync,
    isCancelling: cancel.isPending,
    isRecordingPayment: recordPayment.isPending,
  };
}
