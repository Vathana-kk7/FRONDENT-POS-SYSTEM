// components/layout/Header.jsx
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Mail, Bell, ChevronDown, User, Settings, LogOut } from "lucide-react";
import useAuth from "../../features/auth/hooks/useAuth";
import NotificationService from "../../features/notifications/services/notificationService";
import { hasPermission } from "../../utils/permissions";
import { showToast } from "../../utils/toast";
import { useGeneralSettings } from "../../context/GeneralSettingsContext";
import { useTranslation } from "../../utils/i18n";
import { NOTIFICATIONS_UPDATED_EVENT } from "../../utils/notificationEvents";
import { getAvatarUrl } from "../../utils/avatarUrl.js";

export default function Header() {
  const { user, logout } = useAuth();
  const { storeName } = useGeneralSettings();
  const t = useTranslation();
  const navigate = useNavigate();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationUnread, setNotificationUnread] = useState(0);
  const [messageUnread, setMessageUnread] = useState(0);
  const [notificationError, setNotificationError] = useState("");
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);
  const notificationsRef = useRef(null);
  const profileMenuRef = useRef(null);
  const roleLabel = typeof user?.role === "string" ? user.role : user?.role?.name;
  const canOpenSettings = hasPermission(user, "settings.view");
  const avatarUrl = getAvatarUrl(user?.avatar_url || user?.avatar) || "/Images/vathana.jpg";

  const refreshHeaderData = useCallback(async () => {
    try {
      const [notificationData, messageData] = await Promise.all([
        NotificationService.getNotifications(),
        NotificationService.getMessageUnreadCount(),
      ]);
      setNotifications(notificationData.data || []);
      setNotificationUnread(notificationData.unread_count || 0);
      setMessageUnread(messageData.unread_count || 0);
      setNotificationError("");
    } catch (error) {
      setNotificationError(
        error?.response?.data?.message || error?.message || "Could not load notifications."
      );
    }
  }, []);

  useEffect(() => {
    if (!user) return undefined;

    refreshHeaderData();
    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, refreshHeaderData);
    const timer = window.setInterval(refreshHeaderData, 30000);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, refreshHeaderData);
    };
  }, [user, refreshHeaderData]);

  useEffect(() => setAvatarLoadFailed(false), [avatarUrl]);

  useEffect(() => {
    if (!showNotifications) return undefined;

    const handlePointerDown = (event) => {
      if (!notificationsRef.current?.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setShowNotifications(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showNotifications]);

  useEffect(() => {
    if (!showProfileMenu) return undefined;

    const handlePointerDown = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setShowProfileMenu(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showProfileMenu]);

  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.read_at) {
        await NotificationService.markNotificationRead(notification.id);
      }
      setShowNotifications(false);
      await refreshHeaderData();
      if (notification.data?.url) navigate(notification.data.url);
    } catch (error) {
      setNotificationError(
        error?.response?.data?.message || error?.message || "Could not open notification."
      );
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    try {
      await NotificationService.markAllNotificationsRead();
      await refreshHeaderData();
    } catch (error) {
      setNotificationError(
        error?.response?.data?.message || error?.message || "Could not update notifications."
      );
    }
  };

  const handleLogout = async () => {
    setShowProfileMenu(false);
    setIsLoggingOut(true);

    try {
      await logout();
    } catch (error) {
      showToast(
        error?.response?.data?.message || error?.message || "Logout failed. Please try again.",
        "error"
      );
    } finally {
      setIsLoggingOut(false);
      navigate("/login", { replace: true });
    }
  };

  return (
    <header className="h-20 bg-white border-b flex items-center justify-between px-6 shrink-0">
      {/* Company Info - ខាងឆ្វេង */}
      <div className="flex items-center gap-2">
        <div className="flex justify-center items-center">
          <img
              src="/Logo_POS.png"
              alt="POS logo"
              className="w-12 h-12 rounded-lg object-cover border border-gray-300 shadow-sm cursor-pointer"
            />
        </div>
        <span className="font-bold text-lg text-gray-800">
          {storeName || user?.companyName || "Top Most Systems Ltd"}
        </span>
      </div>

      {/* Search Bar - កណ្តាល */}
      <div className="flex-1 max-w-md mx-8 relative">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          size={18}
        />
        <input
          type="text"
          placeholder={t("Search...")}
          className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-lg text-sm border border-blue-100
                     focus:outline-none focus:ring-2 focus:ring-blue-900"
        />
      </div>

      {/* Icons + Profile - ខាងស្តាំ */}
      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={() => navigate("/inbox")}
          aria-label={`${t("Open inbox")}${messageUnread ? `, ${messageUnread} unread messages` : ""}`}
          className="relative rounded-md p-1 hover:bg-gray-100"
        >
          <Mail className="text-gray-400" size={25} />
          {messageUnread > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] text-white">
              {messageUnread > 99 ? "99+" : messageUnread}
            </span>
          )}
        </button>

        <div className="relative" ref={notificationsRef}>
          <button
            type="button"
            onClick={() => setShowNotifications((shown) => !shown)}
            aria-label={`${t("Notifications")}${notificationUnread ? `, ${notificationUnread} unread` : ""}`}
            aria-expanded={showNotifications}
            className="relative rounded-md p-1 hover:bg-gray-100"
          >
            <Bell className="text-gray-400" size={25} />
            {notificationUnread > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] text-white">
                {notificationUnread > 99 ? "99+" : notificationUnread}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-11 z-50 w-80 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                <h2 className="text-sm font-semibold text-gray-900">{t("Notifications")}</h2>
                {notificationUnread > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllNotificationsRead}
                    className="text-xs font-medium text-indigo-700 hover:underline"
                  >
                    {t("Mark all read")}
                  </button>
                )}
              </div>
              {notificationError && (
                <p role="alert" className="px-4 py-3 text-xs text-red-600">
                  {notificationError}
                </p>
              )}
              {notifications.length === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-gray-500">
                {t("No notifications yet.")}
                </p>
              ) : (
                <ul className="max-h-96 divide-y divide-gray-100 overflow-y-auto">
                  {notifications.map((notification) => (
                    <li key={notification.id}>
                      <button
                        type="button"
                        onClick={() => handleNotificationClick(notification)}
                        className={`w-full px-4 py-3 text-left hover:bg-gray-50 ${
                          notification.read_at ? "" : "bg-indigo-50/50"
                        }`}
                      >
                        <span className="flex items-start gap-2">
                          {!notification.read_at && (
                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                          )}
                          <span className="min-w-0">
                            <span className="block text-sm font-medium text-gray-900">
                              {notification.data?.title || "POS notification"}
                            </span>
                            <span className="mt-0.5 block text-xs text-gray-600">
                              {notification.data?.message || ""}
                            </span>
                            <span className="mt-1 block text-[11px] text-gray-400">
                              {new Date(notification.created_at).toLocaleString()}
                            </span>
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Profile Menu */}
        <div className="relative" ref={profileMenuRef}>
          <button
            type="button"
            aria-expanded={showProfileMenu}
            aria-label="Open profile menu"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2"
          >
            {avatarLoadFailed ? (
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-800">
                {(user?.name || "?").slice(0, 1).toUpperCase()}
              </span>
            ) : (
              <img
                src={avatarUrl}
                alt="avatar"
                className="w-9 h-9 rounded-full object-cover"
                onError={() => setAvatarLoadFailed(true)}
              />
            )}
            <div className="text-left hidden md:block">
              <p className="text-sm font-medium text-gray-800">
                {user?.name || "Segun Oloto"}
              </p>
              <p className="text-xs text-gray-400">
                {roleLabel || "Procurement Manager"}
              </p>
            </div>
            <ChevronDown size={16} className="text-gray-400" />
          </button>

          {/* Dropdown */}
          {showProfileMenu && (
            <div
              className="
                absolute right-0 top-14 w-72
                overflow-hidden
                rounded-[20px]
                border border-white/30
                backdrop-blur-[40px]
                bg-[rgba(242,242,247,0.72)]
                shadow-[0_10px_35px_rgba(0,0,0,0.15)]
                ring-1 ring-white/20
                z-50
              "
              style={{
                WebkitBackdropFilter: "blur(40px) saturate(180%)",
                backdropFilter: "blur(40px) saturate(180%)",
              }}
            >
              <div className="px-5 py-4 border-b border-black/5">
                <h3 className="font-semibold text-[15px] text-[#1d1d1f]">
                  {user?.name}
                </h3>
                <p className="text-sm text-[#6e6e73]">
                  {user?.email}
                </p>
              </div>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setShowProfileMenu(false);
                  navigate("/profile");
                }}
                className="flex w-full items-center gap-3 px-5 py-3 text-left text-[#1d1d1f] transition hover:bg-white/40"
              >
                <User size={17} />
                {t("Profile")}
              </button>

              {canOpenSettings && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setShowProfileMenu(false);
                    navigate("/setting");
                  }}
                  className="flex w-full items-center gap-3 px-5 py-3 text-left text-[#1d1d1f] transition hover:bg-white/40"
                >
                  <Settings size={17} />
                  {t("Settings")}
                </button>
              )}

              {canOpenSettings && <div className="mx-4 border-t border-black/5" />}

              <button
                type="button"
                role="menuitem"
                disabled={isLoggingOut}
                onClick={handleLogout}
                className="flex w-full items-center gap-3 px-5 py-3 text-left text-[#ff3b30] transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut size={17} />
                {isLoggingOut ? t("Logging out...") : t("Logout")}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}