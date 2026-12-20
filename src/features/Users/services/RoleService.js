import { privateApi } from "../../../services/api";

const RoleService = {
  async getAll(params = {}) {
    const { data } = await privateApi.get("/roles", { params });
    return data;
  },
  async getById(id) {
    const { data } = await privateApi.get(`/roles/${id}`);
    return data;
  },
  async create(payload) {
    const { data } = await privateApi.post("/roles", payload);
    return data;
  },
  async update({ id, ...payload }) {
    const { data } = await privateApi.put(`/roles/${id}`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await privateApi.delete(`/roles/${id}`);
    return data;
  },
  async getPermissions() {
    const { data } = await privateApi.get("/permissions");
    return data;
  },
  async syncPermissions({ id, permission_ids }) {
    const { data } = await privateApi.put(`/roles/${id}/permissions`, { permission_ids });
    return data;
  },
};

export default RoleService;
