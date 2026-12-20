import { useState } from "react";
import {
  ArrowDownToLine,
  ChevronLeft,
  ChevronRight,
  KeyRound,
  Plus,
  Search,
  Shield,
  Users,
  X,
} from "lucide-react";
import RolesTable from "../components/RolesTable";
import {
  useCreateRole,
  useDeleteRole,
  useGetAllRoles,
  useGetPermissions,
  useSyncRolePermissions,
  useUpdateRole,
} from "../../hooks/useRoleManagement";

const buttonClass = "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50";
const inputClass = "h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const EMPTY_LIST = [];

function messageFrom(error) {
  return error?.response?.data?.message || error?.message || "Something went wrong. Please try again.";
}

function RoleDialog({ dialog, permissions, permissionsLoading, permissionsError, onClose, onSave, pending, error }) {
  const role = dialog.role;
  const [form, setForm] = useState({
    name: role?.name ?? "",
    department: role?.department ?? "",
    description: role?.description ?? "",
    is_active: role?.is_active ?? true,
  });
  const [term, setTerm] = useState("");
  const title = dialog.type === "view" ? "Role details" : dialog.type === "delete" ? "Delete role" : dialog.type === "permissions" ? "Manage role permissions" : role ? "Edit role" : "Add new role";
  const groups = permissions && typeof permissions === "object" ? Object.entries(permissions) : [];
  const visibleGroups = groups.map(([module, items]) => [module, items.filter((permission) => `${permission.name} ${permission.slug} ${permission.module}`.toLowerCase().includes(term.toLowerCase()))]).filter(([, items]) => items.length);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="role-dialog-title" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-start justify-between gap-4"><div><h2 id="role-dialog-title" className="text-lg font-semibold text-gray-900">{title}</h2><p className="mt-1 text-sm text-gray-500">{dialog.type === "permissions" ? `Choose the permissions granted to ${role?.name}.` : "Configure the role details and access."}</p></div><button type="button" aria-label="Close dialog" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100" onClick={onClose}><X size={18} /></button></div>

        {dialog.type === "form" && <form className="grid gap-4 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); onSave(form); }}>
          <label className="text-sm font-medium text-gray-700">Role name<input className={`${inputClass} mt-1 font-normal`} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required maxLength={100} /></label>
          <label className="text-sm font-medium text-gray-700">Department<input className={`${inputClass} mt-1 font-normal`} value={form.department} onChange={(event) => setForm((current) => ({ ...current, department: event.target.value }))} maxLength={100} /></label>
          <label className="text-sm font-medium text-gray-700 sm:col-span-2">Description<textarea className="mt-1 min-h-24 w-full rounded-lg border border-gray-200 p-3 text-sm outline-none focus:border-blue-500" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} maxLength={2000} /></label>
          <label className="flex items-center gap-2 text-sm text-gray-700 sm:col-span-2"><input type="checkbox" checked={Boolean(form.is_active)} onChange={(event) => setForm((current) => ({ ...current, is_active: event.target.checked }))} />Active role</label>
          {error && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{messageFrom(error)}</p>}
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2"><button type="button" className={`${buttonClass} border border-gray-200 text-gray-700`} onClick={onClose}>Cancel</button><button type="submit" className={`${buttonClass} bg-blue-700 text-white hover:bg-blue-800`} disabled={pending}>{pending ? "Saving..." : "Save role"}</button></div>
        </form>}

        {dialog.type === "permissions" && <>
          <label className="relative mb-4 block"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={17} /><input className={`${inputClass} pl-10`} placeholder="Search permissions..." value={term} onChange={(event) => setTerm(event.target.value)} /></label>
          <div className="max-h-[55vh] space-y-4 overflow-y-auto pr-1">{permissionsLoading && <p className="p-8 text-center text-sm text-gray-500">Loading permissions...</p>}{permissionsError && <p role="alert" className="p-4 text-sm text-red-600">{messageFrom(permissionsError)}</p>}{visibleGroups.map(([module, items]) => <fieldset key={module} className="rounded-xl border border-gray-200 p-4"><legend className="px-2 text-sm font-semibold text-gray-800">{module}</legend><div className="grid gap-2 sm:grid-cols-2">{items.map((permission) => <label key={permission.id} className="flex items-start gap-2 rounded-lg p-2 hover:bg-gray-50"><input type="checkbox" checked={dialog.selected.includes(permission.id)} onChange={(event) => onSave({ permissionId: permission.id, checked: event.target.checked })} /><span><span className="block text-sm text-gray-800">{permission.name}</span><span className="text-xs text-gray-500">{permission.slug}</span></span></label>)}</div></fieldset>)}
            {!permissionsLoading && visibleGroups.length === 0 && <p className="p-8 text-center text-sm text-gray-500">No permissions found.</p>}
          </div>
          {error && <p role="alert" className="mt-3 text-sm text-red-600">{messageFrom(error)}</p>}
          <div className="mt-5 flex justify-end gap-2"><button type="button" className={`${buttonClass} border border-gray-200 text-gray-700`} onClick={onClose}>Cancel</button><button type="button" className={`${buttonClass} bg-blue-700 text-white hover:bg-blue-800`} disabled={pending || permissionsLoading || Boolean(permissionsError)} onClick={() => onSave({ submit: true })}>{pending ? "Saving..." : "Save permissions"}</button></div>
        </>}

        {dialog.type === "view" && role && <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-lg bg-gray-50 p-3"><p className="text-xs uppercase text-gray-500">Department</p><p className="mt-1 text-sm text-gray-900">{role.department || "—"}</p></div><div className="rounded-lg bg-gray-50 p-3"><p className="text-xs uppercase text-gray-500">Status</p><p className="mt-1 text-sm text-gray-900">{role.is_active ? "Active" : "Inactive"}</p></div><div className="rounded-lg bg-gray-50 p-3 sm:col-span-2"><p className="text-xs uppercase text-gray-500">Description</p><p className="mt-1 text-sm text-gray-900">{role.description || "No description provided."}</p></div><div className="rounded-lg bg-gray-50 p-3 sm:col-span-2"><p className="text-xs uppercase text-gray-500">Permissions</p><p className="mt-1 text-sm text-gray-900">{(role.permissions ?? []).map((permission) => permission.name).join(", ") || "None"}</p></div></div>}

        {dialog.type === "delete" && role && <div><p className="text-sm text-gray-600">Delete the <strong>{role.name}</strong> role? Roles assigned to users cannot be deleted.</p>{error && <p role="alert" className="mt-3 text-sm text-red-600">{messageFrom(error)}</p>}<div className="mt-6 flex justify-end gap-2"><button type="button" className={`${buttonClass} border border-gray-200 text-gray-700`} onClick={onClose}>Cancel</button><button type="button" className={`${buttonClass} bg-red-600 text-white hover:bg-red-700`} disabled={pending} onClick={onSave}>{pending ? "Deleting..." : "Delete role"}</button></div></div>}
        {dialog.type === "view" && <div className="mt-6 flex justify-end"><button type="button" className={`${buttonClass} border border-gray-200 text-gray-700`} onClick={onClose}>Close</button></div>}
      </section>
    </div>
  );
}

export default function Roles() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(null);
  const perPage = 10;

  const rolesQuery = useGetAllRoles({ search, status });
  const permissionsQuery = useGetPermissions();
  const createRole = useCreateRole();
  const updateRole = useUpdateRole();
  const deleteRole = useDeleteRole();
  const syncPermissions = useSyncRolePermissions();
  const roles = rolesQuery.data?.data ?? EMPTY_LIST;
  const stats = rolesQuery.data?.stats ?? {};
  const permissions = permissionsQuery.data?.data ?? {};
  const pages = Math.max(1, Math.ceil(roles.length / perPage));
  const shownRoles = roles.slice((page - 1) * perPage, page * perPage);
  const currentMutation = dialog?.type === "form" ? (dialog.role ? updateRole : createRole) : dialog?.type === "delete" ? deleteRole : dialog?.type === "permissions" ? syncPermissions : null;
  const mutationError = currentMutation?.error;
  const pageMutationError = [createRole, updateRole, deleteRole, syncPermissions].find((mutation) => mutation.isError)?.error;
  const summary = [
    { title: "Total Roles", value: stats.total_roles ?? roles.length, icon: Shield, tone: "bg-blue-50 text-blue-700" },
    { title: "Active Roles", value: stats.active_roles ?? roles.filter((role) => role.is_active).length, icon: UserCheckIcon, tone: "bg-emerald-50 text-emerald-700" },
    { title: "Total Permissions", value: stats.total_permissions ?? 0, icon: KeyRound, tone: "bg-violet-50 text-violet-700" },
    { title: "Assigned Users", value: stats.assigned_users ?? roles.reduce((total, role) => total + role.users_count, 0), icon: Users, tone: "bg-amber-50 text-amber-700" },
  ];

  async function saveRole(form) {
    try {
      if (dialog.role) await updateRole.mutateAsync({ id: dialog.role.id, ...form });
      else await createRole.mutateAsync(form);
      setDialog(null);
    } catch { /* Mutation state renders the API validation error in the dialog. */ }
  }
  async function removeRole() {
    try { await deleteRole.mutateAsync(dialog.role.id); setDialog(null); }
    catch { /* Mutation state renders the API error in the confirmation. */ }
  }
  async function savePermissions(data) {
    if (!data.submit) {
      setDialog((current) => {
        const selected = new Set(current.selected);
        if (data.checked) selected.add(data.permissionId);
        else selected.delete(data.permissionId);
        return { ...current, selected: [...selected] };
      });
      return;
    }
    try {
      await syncPermissions.mutateAsync({ id: dialog.role.id, permission_ids: dialog.selected });
      setDialog(null);
    } catch { /* Mutation state renders the API error in the dialog. */ }
  }
  async function toggleActive(role) {
    try { await updateRole.mutateAsync({ id: role.id, is_active: !role.is_active }); }
    catch { /* The shared API error is shown above the table. */ }
  }
  function exportRoles() {
    const header = ["Role", "Department", "Status", "Permissions", "Assigned Users", "Last Modified"];
    const lines = roles.map((role) => [role.name, role.department, role.is_active ? "Active" : "Inactive", role.permissions_count, role.users_count, role.updated_at].map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`).join(","));
    const url = URL.createObjectURL(new Blob([[header.join(","), ...lines].join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "roles.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="px-5 pb-8">
      <header className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-xl font-semibold text-gray-900">Roles &amp; Permissions Management</h1><p className="mt-1 text-sm text-gray-500">Control role access and permissions</p></div><div className="flex gap-2"><button type="button" className={`${buttonClass} bg-blue-700 text-white hover:bg-blue-800`} onClick={() => setDialog({ type: "form", role: null })}><Plus size={17} />Add New Role</button><button type="button" className={`${buttonClass} border border-gray-200 bg-white text-gray-700 hover:bg-gray-50`} onClick={exportRoles}><ArrowDownToLine size={17} />Export</button></div></header>

      <section className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm"><label className="relative min-w-[230px] flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={17} /><input className={`${inputClass} pl-10`} placeholder="Search roles..." value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></label><select className={`${inputClass} w-auto min-w-[160px]`} value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} aria-label="Filter roles by status"><option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></select><button type="button" className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700" onClick={() => { setStatus(status === "active" ? "" : "active"); setPage(1); }}>Active</button><button type="button" className="rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-600" onClick={() => { setStatus(status === "inactive" ? "" : "inactive"); setPage(1); }}>Inactive</button></section>

      <section className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{summary.map(({ title, value, icon: Icon, tone }) => <article key={title} className="flex items-center gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm"><div className={`flex h-12 w-12 items-center justify-center rounded-xl ${tone}`}><Icon size={23} /></div><div><p className="text-sm text-gray-500">{title}</p><p className="mt-1 text-2xl font-semibold text-gray-900">{value}</p></div></article>)}</section>

      {rolesQuery.isError && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{messageFrom(rolesQuery.error)}</p>}
      {permissionsQuery.isError && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{messageFrom(permissionsQuery.error)}</p>}
      {pageMutationError && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{messageFrom(pageMutationError)}</p>}
      <RolesTable roles={shownRoles} isLoading={rolesQuery.isLoading} onView={(role) => setDialog({ type: "view", role })} onEdit={(role) => setDialog({ type: "form", role })} onDelete={(role) => setDialog({ type: "delete", role })} onPermissions={(role) => setDialog({ type: "permissions", role, selected: (role.permissions ?? []).map((permission) => permission.id) })} onToggleActive={toggleActive} />
      <footer className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-100 bg-white p-3 text-sm text-gray-600"><span>Showing {roles.length ? (page - 1) * perPage + 1 : 0} to {Math.min(page * perPage, roles.length)} of {roles.length} roles</span><nav aria-label="Roles pagination" className="flex items-center gap-1"><button type="button" aria-label="Previous page" className="rounded-md p-2 hover:bg-gray-100 disabled:opacity-40" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}><ChevronLeft size={18} /></button>{Array.from({ length: pages }, (_, index) => index + 1).map((number) => <button key={number} type="button" className={`h-9 min-w-9 rounded-md px-2 ${number === page ? "bg-blue-700 text-white" : "hover:bg-gray-100"}`} onClick={() => setPage(number)}>{number}</button>)}<button type="button" aria-label="Next page" className="rounded-md p-2 hover:bg-gray-100 disabled:opacity-40" disabled={page >= pages} onClick={() => setPage((value) => value + 1)}><ChevronRight size={18} /></button></nav></footer>

      {dialog && <RoleDialog key={`${dialog.type}-${dialog.role?.id ?? "new"}`} dialog={dialog} permissions={permissions} permissionsLoading={permissionsQuery.isLoading} permissionsError={permissionsQuery.error} onClose={() => setDialog(null)} onSave={dialog.type === "form" ? saveRole : dialog.type === "delete" ? removeRole : dialog.type === "permissions" ? savePermissions : undefined} pending={currentMutation?.isPending ?? false} error={mutationError} />}
    </main>
  );
}

function UserCheckIcon(props) {
  return <Users {...props} />;
}
