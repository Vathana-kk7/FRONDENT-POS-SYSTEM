import { privateApi } from "../../../services/api";

const UserService = {
  async getAll(params = {}) {
    const { data } = await privateApi.get("/users", { params });
    return data;
  },
  async getById(id) {
    const { data } = await privateApi.get(`/users/${id}`);
    return data;
  },
  async create(payload) {
    const { data } = await privateApi.post("/users", payload);
    return data;
  },
  async update({ id, ...payload }) {
    const { data } = await privateApi.put(`/users/${id}`, payload);
    return data;
  },
  async changeRole({ id, role_id }) {
    const { data } = await privateApi.patch(`/users/${id}/role`, { role_id });
    return data;
  },
  async changeStatus({ id, status }) {
    const { data } = await privateApi.patch(`/users/${id}/status`, { status });
    return data;
  },
  async remove(id) {
    const { data } = await privateApi.delete(`/users/${id}`);
    return data;
  },
  async bulkAction(payload) {
    const { data } = await privateApi.post("/users/bulk-action", payload);
    return data;
  },
  export(params = {}) {
    return privateApi.get("/users/export", { params, responseType: "blob" });
  },
};

export default UserService;
