import { useEffect, useRef, useState } from "react";
import { Camera, KeyRound, Mail, Save } from "lucide-react";
import { useAuthContext } from "../../../context/AuthContext";
import AuthService from "../services/auth.service";
import { getAvatarUrl } from "../../../utils/avatarUrl.js";

const inputClass = "mt-1 h-10 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

function displayDate(value) {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not available" : date.toLocaleString();
}

function errorMessage(error) {
  return error?.response?.data?.message
    || Object.values(error?.response?.data?.errors ?? {}).flat()[0]
    || error?.message
    || "Could not save your changes. Please try again.";
}

function Feedback({ message, error = false }) {
  if (!message) return null;
  return <p role={error ? "alert" : "status"} className={`mt-3 text-sm ${error ? "text-red-600" : "text-emerald-700"}`}>{message}</p>;
}

export default function Profile() {
  const { user, refreshUser } = useAuthContext();
  const role = typeof user?.role === "string" ? user.role : user?.role?.name;
  const permissions = Array.isArray(user?.role?.permissions)
    ? user.role.permissions.map((permission) => permission.name || permission.slug)
    : user?.permissions ?? [];

  const [email, setEmail] = useState(user?.email ?? "");
  const [currentEmailPassword, setCurrentEmailPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);
  const [pending, setPending] = useState("");
  const [feedback, setFeedback] = useState({});
  const avatarInput = useRef(null);

  useEffect(() => setEmail(user?.email ?? ""), [user?.email]);

  const avatarUrl = getAvatarUrl(user?.avatar_url || user?.avatar);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview("");
      return undefined;
    }

    const previewUrl = URL.createObjectURL(avatarFile);
    setAvatarPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [avatarFile]);

  useEffect(() => setAvatarLoadFailed(false), [avatarPreview, avatarUrl]);

  async function saveSection(section, payload, onSuccess) {
    setPending(section);
    setFeedback((current) => ({ ...current, [section]: null, [`${section}Error`]: false }));

    try {
      await AuthService.updateProfile(payload);
      await refreshUser();
      setFeedback((current) => ({ ...current, [section]: "Changes saved successfully." }));
      onSuccess?.();
    } catch (error) {
      setFeedback((current) => ({ ...current, [section]: errorMessage(error), [`${section}Error`]: true }));
    } finally {
      setPending("");
    }
  }

  function chooseAvatar(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setFeedback((current) => ({ ...current, avatar: "Choose a JPG, PNG, or WebP image.", avatarError: true }));
      setAvatarFile(null);
      event.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFeedback((current) => ({ ...current, avatar: "Image size must be 2 MB or less.", avatarError: true }));
      setAvatarFile(null);
      event.target.value = "";
      return;
    }

    setFeedback((current) => ({ ...current, avatar: null, avatarError: false }));
    setAvatarFile(file);
  }

  const rolePermissions = permissions.map((permission) =>
    typeof permission === "string" ? permission : permission?.slug
  ).filter(Boolean);

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="text-xl font-semibold text-gray-900">My Profile</h1>
        <p className="mt-1 text-sm text-gray-500">Update your profile photo, email, and password.</p>
      </header>

      <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-5">
          {(avatarPreview || avatarUrl) && !avatarLoadFailed ? (
            <img
              src={avatarPreview || avatarUrl}
              alt={`${user?.name || "User"} profile`}
              className="h-20 w-20 rounded-full border border-gray-200 object-cover"
              onError={() => setAvatarLoadFailed(true)}
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-2xl font-semibold text-indigo-800">
              {(user?.name || "?").slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-[220px] flex-1">
            <h2 className="font-semibold text-gray-900">{user?.name || "User"}</h2>
            <p className="text-sm text-gray-500">{role || "No role assigned"}</p>
            <form
              className="mt-3 flex flex-wrap items-center gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                if (!avatarFile) return;
                saveSection("avatar", { avatar: avatarFile }, () => {
                  setAvatarFile(null);
                  if (avatarInput.current) avatarInput.current.value = "";
                });
              }}
            >
              <input
                ref={avatarInput}
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                className="block max-w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
                onChange={chooseAvatar}
                aria-label="Choose profile image"
              />
              <button
                type="submit"
                disabled={!avatarFile || pending === "avatar"}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-indigo-700 px-3 text-sm font-medium text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Camera size={16} />
                {pending === "avatar" ? "Uploading..." : "Save photo"}
              </button>
            </form>
            <p className="mt-1 text-xs text-gray-500">JPG, PNG, or WebP; maximum 2 MB.</p>
            <Feedback message={feedback.avatar} error={feedback.avatarError} />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Mail size={18} className="text-indigo-700" />
          <h2 className="font-semibold text-gray-900">Change Gmail / Email</h2>
        </div>
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            saveSection("email", { email: email.trim(), current_password: currentEmailPassword }, () => setCurrentEmailPassword(""));
          }}
        >
          <label className="text-sm font-medium text-gray-700">
            New email
            <input className={inputClass} type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Current password
            <input className={inputClass} type="password" autoComplete="current-password" required value={currentEmailPassword} onChange={(event) => setCurrentEmailPassword(event.target.value)} />
          </label>
          <p className="text-xs text-gray-500 sm:col-span-2">The new email takes effect immediately and will be used the next time you sign in.</p>
          <Feedback message={feedback.email} error={feedback.emailError} />
          <div className="flex justify-end sm:col-span-2">
            <button type="submit" disabled={pending === "email" || email.trim() === user?.email} className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-700 px-4 text-sm font-medium text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50">
              <Save size={16} />
              {pending === "email" ? "Saving..." : "Update email"}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <KeyRound size={18} className="text-indigo-700" />
          <h2 className="font-semibold text-gray-900">Change password</h2>
        </div>
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            saveSection("password", {
              current_password: currentPassword,
              new_password: newPassword,
              new_password_confirmation: confirmPassword,
            }, () => {
              setCurrentPassword("");
              setNewPassword("");
              setConfirmPassword("");
            });
          }}
        >
          <label className="text-sm font-medium text-gray-700 sm:col-span-2">
            Current password
            <input className={inputClass} type="password" autoComplete="current-password" required value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
          </label>
          <label className="text-sm font-medium text-gray-700">
            New password
            <input className={inputClass} type="password" autoComplete="new-password" minLength={8} required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Confirm new password
            <input className={inputClass} type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
          </label>
          <p className="text-xs text-gray-500 sm:col-span-2">Use at least 8 characters. Your current password is required to make this change.</p>
          <Feedback message={feedback.password} error={feedback.passwordError} />
          <div className="flex justify-end sm:col-span-2">
            <button type="submit" disabled={pending === "password"} className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-700 px-4 text-sm font-medium text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50">
              <Save size={16} />
              {pending === "password" ? "Saving..." : "Update password"}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-gray-900">Account details</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><dt className="text-xs font-medium uppercase text-gray-500">Email</dt><dd className="mt-1 text-sm text-gray-900">{user?.email || "Not available"}</dd></div>
          <div><dt className="text-xs font-medium uppercase text-gray-500">Phone</dt><dd className="mt-1 text-sm text-gray-900">{user?.phone || "Not provided"}</dd></div>
          <div><dt className="text-xs font-medium uppercase text-gray-500">Account status</dt><dd className="mt-1 text-sm capitalize text-gray-900">{user?.status || "Active"}</dd></div>
          <div><dt className="text-xs font-medium uppercase text-gray-500">Last login</dt><dd className="mt-1 text-sm text-gray-900">{displayDate(user?.last_login_at)}</dd></div>
        </dl>
        <h3 className="mt-6 font-medium text-gray-900">Assigned permissions</h3>
        {rolePermissions.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {rolePermissions.map((permission) => <li key={permission} className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">{permission}</li>)}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-gray-500">No permissions assigned.</p>
        )}
      </section>
    </section>
  );
}