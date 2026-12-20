import { privateApi } from "../../../services/api";

const NotificationService = {
  async getNotifications() {
    const { data } = await privateApi.get("/notifications");
    return data;
  },
  async markNotificationRead(id) {
    const { data } = await privateApi.patch(`/notifications/${id}/read`);
    return data;
  },
  async markAllNotificationsRead() {
    const { data } = await privateApi.patch("/notifications/read-all");
    return data;
  },
  async getMessageUnreadCount() {
    const { data } = await privateApi.get("/messages/unread-count");
    return data;
  },
  async getMessages(folder = "inbox", page = 1) {
    const { data } = await privateApi.get("/messages", { params: { folder, page } });
    return data;
  },
  async getRecipients() {
    const { data } = await privateApi.get("/messages/recipients");
    return data;
  },
  async sendMessage(payload) {
    const { data } = await privateApi.post("/messages", payload);
    return data;
  },
  async markMessageRead(id) {
    const { data } = await privateApi.patch(`/messages/${id}/read`);
    return data;
  },
};

export default NotificationService;
