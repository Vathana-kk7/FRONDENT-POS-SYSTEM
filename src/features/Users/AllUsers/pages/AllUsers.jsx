import { useMemo, useState } from "react";
import {
  ArrowDownToLine,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Shield,
  Users,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import UserAllTable from "../components/UserAllTable";
import UserService from "../../services/UserService";
import {
  useBulkUserAction,
  useChangeUserRole,
  useChangeUserStatus,
  useCreateUser,
  useDeleteUser,
  useGetAllUsers,
  useUpdateUser,
} from "../../hooks/useUserManagement";
import { useGetAllRoles } from "../../hooks/useRoleManagement";

const buttonClass = "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50";
const inputClass = "h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const EMPTY_LIST = [];
const EMPTY_STATS = {};

function messageFrom(error) {
  return error?.response?.data?.message || error?.message || "Something went wrong. Please try again.";
}

function UserDialog({ type, user, roles, rolesLoading, rolesError, onClose, onSave, pending, error }) {
  const [form, setForm] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    role_id: user?.role_id ?? user?.role?.id ?? "",
    status: user?.status ?? "active",
    password: "",
  });
  const setField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const isForm = type === "form";
  const title = type === "view" ? "User details" : type === "permissions" ? "Assigned permissions" : type === "delete" ? "Delete user" : user ? "Edit user" : "Add new user";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="user-dialog-title" className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="user-dialog-title" className="text-lg font-semibold text-gray-900">{title}</h2>
            <p className="mt-1 text-sm text-gray-500">{type === "permissions" ? `Permissions inherited from ${user?.role?.name ?? "the assigned role"}.` : "Manage account information and access."}</p>
          </div>
          <button type="button" aria-label="Close dialog" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100" onClick={onClose}><X size={18} /></button>
        </div>

        {isForm && (
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); onSave(form); }}>
            <label className="text-sm font-medium text-gray-700">Full name<input className={`${inputClass} mt-1 font-normal`} value={form.name} onChange={setField("name")} required maxLength={255} /></label>
            <label className="text-sm font-medium text-gray-700">Email<input className={`${inputClass} mt-1 font-normal`} type="email" value={form.email} onChange={setField("email")} required /></label>
            <label className="text-sm font-medium text-gray-700">Phone number<input className={`${inputClass} mt-1 font-normal`} value={form.phone} onChange={setField("phone")} /></label>
            <label className="text-sm font-medium text-gray-700">Role<select className={`${inputClass} mt-1 font-normal`} value={form.role_id} onChange={setField("role_id")} required disabled={rolesLoading || Boolean(rolesError)}><option value="">{rolesLoading ? "Loading roles..." : "Select a role"}</option>{roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}</select></label>
            <label className="text-sm font-medium text-gray-700">Status<select className={`${inputClass} mt-1 font-normal`} value={form.status} onChange={setField("status")}><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
            <label className="text-sm font-medium text-gray-700">{user ? "New password (optional)" : "Password"}<input className={`${inputClass} mt-1 font-normal`} type="password" value={form.password} onChange={setField("password")} required={!user} minLength={6} autoComplete="new-password" /></label>
            {rolesError && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{messageFrom(rolesError)}</p>}
            {error && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{messageFrom(error)}</p>}
            <div className="flex justify-end gap-2 pt-2 sm:col-span-2"><button type="button" className={`${buttonClass} border border-gray-200 text-gray-700`} onClick={onClose}>Cancel</button><button type="submit" className={`${buttonClass} bg-blue-700 text-white hover:bg-blue-800`} disabled={pending}>{pending ? "Saving..." : "Save user"}</button></div>
          </form>
        )}

        {type === "view" && user && (
          <dl className="grid gap-4 sm:grid-cols-2">{[["Name", user.name], ["Email", user.email], ["Phone", user.phone || "—"], ["Role", user.role?.name || "Unassigned"], ["Status", user.status || "active"], ["Last login", user.last_login_at ? new Date(user.last_login_at).toLocaleString() : "Never"]].map(([label, value]) => <div key={label} className="rounded-lg bg-gray-50 p-3"><dt className="text-xs font-medium uppercase text-gray-500">{label}</dt><dd className="mt-1 text-sm text-gray-900">{value}</dd></div>)}</dl>
        )}

        {type === "permissions" && user && (
          <div className="space-y-2">{user.role?.permissions?.length ? user.role.permissions.map((permission) => <div key={permission.id} className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2"><span className="text-sm text-gray-800">{permission.name}</span><span className="text-xs text-gray-500">{permission.module}</span></div>) : <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">No permissions assigned to this user&apos;s role.</p>}</div>
        )}

        {type === "delete" && user && (
          <div><p className="text-sm text-gray-600">Delete <strong>{user.name}</strong>? This action cannot be undone.</p>{error && <p role="alert" className="mt-3 text-sm text-red-600">{messageFrom(error)}</p>}<div className="mt-6 flex justify-end gap-2"><button type="button" className={`${buttonClass} border border-gray-200 text-gray-700`} onClick={onClose}>Cancel</button><button type="button" className={`${buttonClass} bg-red-600 text-white hover:bg-red-700`} disabled={pending} onClick={onSave}>{pending ? "Deleting..." : "Delete user"}</button></div></div>
        )}

        {(type === "view" || type === "permissions") && <div className="mt-6 flex justify-end"><button type="button" className={`${buttonClass} border border-gray-200 text-gray-700`} onClick={onClose}>Close</button></div>}
      </section>
    </div>
  );
}

export default function AllUsers() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [bulkAction, setBulkAction] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [dialog, setDialog] = useState(null);
  const perPage = 10;

  const usersQuery = useGetAllUsers({ page, per_page: perPage, search, status });
  const rolesQuery = useGetAllRoles();
  const usersPage = usersQuery.data?.data;
  const users = usersPage?.data ?? [];
  const roles = rolesQuery.data?.data ?? EMPTY_LIST;
  const stats = usersQuery.data?.stats ?? EMPTY_STATS;
  const mutations = {
    create: useCreateUser(),
    update: useUpdateUser(),
    remove: useDeleteUser(),
    changeRole: useChangeUserRole(),
    changeStatus: useChangeUserStatus(),
    bulk: useBulkUserAction(),
  };
  const activeMutation = dialog?.type === "delete" ? mutations.remove : dialog?.type === "form" ? (dialog.user ? mutations.update : mutations.create) : null;
  const anyError = Object.values(mutations).find((mutation) => mutation.isError)?.error;
  const pages = Math.max(1, usersPage?.last_page ?? 1);
  const selectedCount = selectedIds.length;
  const summary = useMemo(() => [
    { title: "Total Users", value: stats.total_users ?? 0, icon: Users, tone: "bg-blue-50 text-blue-700" },
    { title: "Active Users", value: stats.active_users ?? 0, icon: UserCheck, tone: "bg-emerald-50 text-emerald-700" },
    { title: "Inactive Users", value: stats.inactive_users ?? 0, icon: UserX, tone: "bg-amber-50 text-amber-700" },
    { title: "Total Roles", value: stats.total_roles ?? roles.length, icon: Shield, tone: "bg-violet-50 text-violet-700" },
  ], [stats, roles.length]);

  const submitUser = async (form) => {
    const payload = { ...form, role_id: Number(form.role_id) };
    if (!payload.password) delete payload.password;
    try {
      if (dialog.user) await mutations.update.mutateAsync({ id: dialog.user.id, ...payload });
      else await mutations.create.mutateAsync(payload);
      setDialog(null);
    } catch { /* Mutation state renders the API validation error in the dialog. */ }
  };
  const deleteUser = async () => {
    try { await mutations.remove.mutateAsync(dialog.user.id); setDialog(null); }
    catch { /* Mutation state renders the API error in the confirmation. */ }
  };
  const updateRole = async (user, roleId) => {
    try { await mutations.changeRole.mutateAsync({ id: user.id, role_id: Number(roleId) }); }
    catch { /* The shared API error is shown above the table. */ }
  };
  const toggleStatus = async (user) => {
    try { await mutations.changeStatus.mutateAsync({ id: user.id, status: user.status === "active" ? "inactive" : "active" }); }
    catch { /* The shared API error is shown above the table. */ }
  };
  const applyBulkAction = async () => {
    if (!bulkAction || selectedIds.length === 0) return;
    try {
      await mutations.bulk.mutateAsync({ action: bulkAction, ids: selectedIds });
      setSelectedIds([]);
      setBulkAction("");
    } catch { /* The shared API error is shown above the table. */ }
  };
  const exportUsers = async () => {
    try {
      const response = await UserService.export({ search, status });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = "users.csv";
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      window.alert(messageFrom(error));
    }
  };
  const toggleSelection = (id) => setSelectedIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);

  return (
    <main className="px-5 pb-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="text-xl font-semibold text-gray-900">All Users &amp; Role Management</h1><p className="mt-1 text-sm text-gray-500">Track User and Roles</p></div>
        <div className="flex gap-2"><button type="button" className={`${buttonClass} bg-blue-700 text-white hover:bg-blue-800`} onClick={() => setDialog({ type: "form", user: null })}><Plus size={17} />Add New Users</button><button type="button" className={`${buttonClass} border border-gray-200 bg-white text-gray-700 hover:bg-gray-50`} onClick={exportUsers}><ArrowDownToLine size={17} />Export</button></div>
      </header>

      <section className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
        <label className="relative min-w-[230px] flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={17} /><input className={`${inputClass} pl-10`} placeholder="Search by name, email..." value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></label>
        <select className={`${inputClass} w-auto min-w-[150px]`} value={bulkAction} onChange={(event) => setBulkAction(event.target.value)} aria-label="Bulk actions"><option value="">Bulk Actions</option><option value="activate">Activate selected</option><option value="deactivate">Deactivate selected</option><option value="delete">Delete selected</option></select>
        <button type="button" className={`${buttonClass} border border-gray-200 text-gray-700`} disabled={!bulkAction || selectedCount === 0 || mutations.bulk.isPending} onClick={applyBulkAction}>Apply{selectedCount ? ` (${selectedCount})` : ""}</button>
        <select className={`${inputClass} w-auto min-w-[155px]`} value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} aria-label="Filter by status"><option value="">Filter by Status</option><option value="active">Active</option><option value="inactive">Inactive</option></select>
        <div className="ml-auto flex gap-2"><button type="button" className={`rounded-full px-4 py-2 text-sm font-medium ${status === "active" ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-600"}`} onClick={() => { setStatus(status === "active" ? "" : "active"); setPage(1); }}>Active</button><button type="button" className={`rounded-full px-4 py-2 text-sm font-medium ${status === "inactive" ? "bg-amber-100 text-amber-800" : "bg-gray-100 text-gray-600"}`} onClick={() => { setStatus(status === "inactive" ? "" : "inactive"); setPage(1); }}>Inactive</button></div>
      </section>

      <section className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{summary.map(({ title, value, icon: Icon, tone }) => <article key={title} className="flex items-center gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm"><div className={`flex h-12 w-12 items-center justify-center rounded-xl ${tone}`}><Icon size={23} /></div><div><p className="text-sm text-gray-500">{title}</p><p className="mt-1 text-2xl font-semibold text-gray-900">{value}</p></div></article>)}</section>

      {usersQuery.isError && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{messageFrom(usersQuery.error)}</p>}
      {rolesQuery.isError && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{messageFrom(rolesQuery.error)}</p>}
      {anyError && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{messageFrom(anyError)}</p>}
      <UserAllTable users={users} roles={roles} selectedIds={selectedIds} isLoading={usersQuery.isLoading} onToggleSelection={toggleSelection} onToggleAll={() => setSelectedIds(selectedIds.length === users.length ? [] : users.map((user) => user.id))} onChangeRole={updateRole} onToggleStatus={toggleStatus} onView={(user) => setDialog({ type: "view", user })} onPermissions={(user) => setDialog({ type: "permissions", user })} onEdit={(user) => setDialog({ type: "form", user })} onDelete={(user) => setDialog({ type: "delete", user })} />

      <footer className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-100 bg-white p-3 text-sm text-gray-600"><span>Showing {usersPage?.from ?? 0} to {usersPage?.to ?? 0} of {usersPage?.total ?? 0} users</span><nav aria-label="Users pagination" className="flex items-center gap-1"><button type="button" className="rounded-md p-2 hover:bg-gray-100 disabled:opacity-40" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}><ChevronLeft size={18} /></button>{Array.from({ length: pages }, (_, index) => index + 1).map((number) => <button key={number} type="button" className={`h-9 min-w-9 rounded-md px-2 ${number === page ? "bg-blue-700 text-white" : "hover:bg-gray-100"}`} aria-current={number === page ? "page" : undefined} onClick={() => setPage(number)}>{number}</button>)}<button type="button" className="rounded-md p-2 hover:bg-gray-100 disabled:opacity-40" aria-label="Next page" disabled={page >= pages} onClick={() => setPage((value) => value + 1)}><ChevronRight size={18} /></button></nav></footer>

      {dialog && <UserDialog key={`${dialog.type}-${dialog.user?.id ?? "new"}`} {...dialog} roles={roles} rolesLoading={rolesQuery.isLoading} rolesError={rolesQuery.error} onClose={() => setDialog(null)} onSave={dialog.type === "delete" ? deleteUser : submitUser} pending={activeMutation?.isPending ?? false} error={activeMutation?.error} />}
    </main>
  );
}
