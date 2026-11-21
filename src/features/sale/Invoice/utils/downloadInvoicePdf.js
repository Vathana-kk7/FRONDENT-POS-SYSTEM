import invoiceService from "../service/invoiceService";

export default async function downloadInvoicePdf(invoice) {
  const blob = await invoiceService.download(invoice.id);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${invoice.invoice_no}.pdf`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
