import { useCallback, useEffect, useState } from "react";
import { Check, Mail, MailOpen, Plus, Send, X } from "lucide-react";
import { useAuthContext } from "../../../context/AuthContext";
import { showToast } from "../../../utils/toast";
import NotificationService from "../services/notificationService";

function getRoleName(role) {
  return (typeof role === "string" ? role : role?.name || "").toLowerCase();
}

function Inbox() {
  const { user } = useAuthContext();
  const canSend = ["admin", "super admin", "manager"].includes(getRoleName(user?.role));
  const [folder, setFolder] = useState("inbox");
  const [messages, setMessages] = useState([]);
  const [recipients, setRecipients] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCompose, setShowCompose] = useState(false);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({ recipient_id: "", subject: "", body: "" });

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await NotificationService.getMessages(folder);
      setMessages(result.data?.data || []);
      setUnreadCount(result.unread_count || 0);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Could not load messages."
      );
    } finally {
      setLoading(false);
    }
  }, [folder]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  useEffect(() => {
    if (!canSend) return;

    NotificationService.getRecipients()
      .then((result) => setRecipients(result.data || []))
      .catch((requestError) => {
        setError(
          requestError?.response?.data?.message ||
            requestError?.message ||
            "Could not load message recipients."
        );
      });
  }, [canSend]);

  const markRead = async (message) => {
    if (folder !== "inbox" || message.read_at) return;

    try {
      const result = await NotificationService.markMessageRead(message.id);
      setMessages((current) =>
        current.map((item) =>
          item.id === message.id ? { ...item, read_at: new Date().toISOString() } : item
        )
      );
      setUnreadCount(result.unread_count || 0);
    } catch (requestError) {
      showToast(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Could not mark the message as read.",
        "error"
      );
    }
  };

  const send = async (event) => {
    event.preventDefault();
    setSending(true);

    try {
      await NotificationService.sendMessage({
        ...form,
        recipient_id: form.recipient_id || null,
      });
      setForm({ recipient_id: "", subject: "", body: "" });
      setShowCompose(false);
      showToast("Message sent successfully.", "success");
      if (folder === "sent") await loadMessages();
    } catch (requestError) {
      showToast(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Could not send the message.",
        "error"
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Messages</h1>
          <p className="mt-1 text-sm text-gray-500">
            {unreadCount ? `${unreadCount} unread message(s)` : "Your internal messages"}
          </p>
        </div>
        {canSend && (
          <button
            type="button"
            onClick={() => setShowCompose(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-800"
          >
            <Plus size={17} />
            New message
          </button>
        )}
      </header>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex gap-1 border-b border-gray-200 px-4">
          <button
            type="button"
            onClick={() => setFolder("inbox")}
            className={`border-b-2 px-4 py-3 text-sm font-medium ${
              folder === "inbox"
                ? "border-indigo-700 text-indigo-700"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            Inbox
          </button>
          {canSend && (
            <button
              type="button"
              onClick={() => setFolder("sent")}
              className={`border-b-2 px-4 py-3 text-sm font-medium ${
                folder === "sent"
                  ? "border-indigo-700 text-indigo-700"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              Sent
            </button>
          )}
        </div>

        {error && (
          <p role="alert" className="m-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {loading ? (
          <p className="p-8 text-center text-sm text-gray-500">Loading messages...</p>
        ) : messages.length === 0 ? (
          <div className="p-12 text-center text-sm text-gray-500">
            <MailOpen className="mx-auto mb-3 text-gray-300" size={30} />
            No messages in this folder.
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {messages.map((message) => (
              <li
                key={message.id}
                className={`p-5 ${folder === "inbox" && !message.read_at ? "bg-indigo-50/40" : ""}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {folder === "inbox" && !message.read_at ? (
                        <Mail size={16} className="shrink-0 text-indigo-700" />
                      ) : (
                        <MailOpen size={16} className="shrink-0 text-gray-400" />
                      )}
                      <h2 className="truncate font-medium text-gray-900">{message.subject}</h2>
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                      {folder === "inbox"
                        ? `From ${message.sender?.name || "Former user"}`
                        : `To ${message.is_broadcast ? "all active users" : (message.recipient_names || []).join(", ")}`}
                      {" · "}
                      {new Date(message.created_at).toLocaleString()}
                    </p>
                    <p className="mt-3 whitespace-pre-wrap break-words text-sm text-gray-700">
                      {message.body}
                    </p>
                  </div>
                  {folder === "inbox" && !message.read_at && (
                    <button
                      type="button"
                      onClick={() => markRead(message)}
                      title="Mark as read"
                      aria-label={`Mark ${message.subject} as read`}
                      className="shrink-0 rounded-lg p-2 text-indigo-700 hover:bg-indigo-100"
                    >
                      <Check size={18} />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {showCompose && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={send}
            className="w-full max-w-lg space-y-4 rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">New message</h2>
              <button
                type="button"
                onClick={() => setShowCompose(false)}
                aria-label="Close compose form"
                className="rounded p-1 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>
            <label className="block space-y-1 text-sm">
              <span className="font-medium text-gray-700">To</span>
              <select
                value={form.recipient_id}
                onChange={(event) => setForm((current) => ({ ...current, recipient_id: event.target.value }))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
              >
                <option value="">All active users</option>
                {recipients.map((recipient) => (
                  <option key={recipient.id} value={recipient.id}>
                    {recipient.name} ({recipient.email})
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium text-gray-700">Subject</span>
              <input
                required
                maxLength={150}
                value={form.subject}
                onChange={(event) => setForm((current) => ({ ...current, subject: event.target.value }))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium text-gray-700">Message</span>
              <textarea
                required
                maxLength={5000}
                rows={5}
                value={form.body}
                onChange={(event) => setForm((current) => ({ ...current, body: event.target.value }))}
                className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2.5"
              />
            </label>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-800 disabled:opacity-60"
              >
                <Send size={16} />
                {sending ? "Sending..." : "Send message"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

export default Inbox;
