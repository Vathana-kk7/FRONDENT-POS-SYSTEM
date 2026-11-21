import { privateApi } from "../../../../services/api";

const invoiceService = {
  async getAll(params) {
    const response = await privateApi.get("/invoices", { params });
    return response.data;
  },

  async getById(id) {
    const response = await privateApi.get(`/invoices/${id}`);
    return response.data?.data ?? response.data;
  },

  async getPayments(id) {
    const response = await privateApi.get(`/invoices/${id}/payments`);
    return response.data?.data ?? [];
  },

  async getTimeline(id) {
    const response = await privateApi.get(`/invoices/${id}/timeline`);
    return response.data?.data ?? [];
  },

  async cancel(id, data) {
    const response = await privateApi.post(`/invoices/${id}/cancel`, data);
    return response.data?.data ?? response.data;
  },

  async recordPayment(id, data) {
    const response = await privateApi.post(`/invoices/${id}/payments`, data);
    return response.data?.data ?? response.data;
  },

  async download(id) {
    const response = await privateApi.get(`/invoices/${id}/download`, {
      responseType: "blob",
    });
    return response.data;
  },
};

export default invoiceService;
