import { Eye, Pencil, ShieldCheck, Trash2 } from "lucide-react";

const colors = ["bg-indigo-700", "bg-emerald-600", "bg-orange-500", "bg-pink-600", "bg-blue-600", "bg-purple-600"];

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase();
}

export default function UserAllTable({ users, roles, selectedIds, isLoading, onToggleSelection, onToggleAll, onChangeRole, onToggleStatus, onView, onPermissions, onEdit, onDelete }) {
  return (
    <div className="mt-5 max-h-[560px] overflow-auto rounded-xl border border-gray-200 bg-white shadow-sm">
      <table className="w-full min-w-[1250px] text-left text-sm">
        <thead className="sticky top-0 z-10 bg-gray-50 text-gray-600"><tr>
          <th className="px-4 py-3"><input type="checkbox" aria-label="Select all users on this page" checked={users.length > 0 && selectedIds.length === users.length} onChange={onToggleAll} /></th>
          {["User", "Email", "Phone Number", "Change Role", "Role", "Current Status", "Last Login", "Assigned Permissions", "Actions"].map((heading) => <th key={heading} className="whitespace-nowrap px-4 py-3 font-semibold">{heading}</th>)}
        </tr></thead>
        <tbody className="divide-y divide-gray-100">
          {isLoading && <tr><td colSpan="10" className="px-4 py-12 text-center text-gray-500">Loading users...</td></tr>}
          {!isLoading && users.length === 0 && <tr><td colSpan="10" className="px-4 py-12 text-center text-gray-500">No users match these filters.</td></tr>}
          {!isLoading && users.map((user, index) => <tr key={user.id} className="dark-table-row hover:bg-gray-50">
            <td className="px-4 py-3"><input type="checkbox" aria-label={`Select ${user.name}`} checked={selectedIds.includes(user.id)} onChange={() => onToggleSelection(user.id)} /></td>
            <td className="px-4 py-3"><div className="flex min-w-[180px] items-center gap-3"><div className={`flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-semibold text-white ${colors[index % colors.length]}`}>{user.avatar ? <img src={user.avatar} alt="" className="h-full w-full object-cover" /> : initials(user.name)}</div><span className="font-medium text-gray-900">{user.name}</span></div></td>
            <td className="px-4 py-3 text-gray-700">{user.email}</td>
            <td className="px-4 py-3 whitespace-nowrap text-gray-700">{user.phone || "—"}</td>
            <td className="px-4 py-3"><select className="h-9 max-w-[150px] rounded-md border border-gray-200 bg-white px-2 text-sm" aria-label={`Change role for ${user.name}`} value={user.role_id ?? ""} onChange={(event) => onChangeRole(user, event.target.value)}><option value="" disabled>Unassigned</option>{roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}</select></td>
            <td className="px-4 py-3"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">{user.role?.name ?? "Unassigned"}</span></td>
            <td className="px-4 py-3"><button type="button" className={`rounded-full px-3 py-1 text-xs font-semibold ${user.status === "inactive" ? "bg-gray-100 text-gray-600" : "bg-emerald-50 text-emerald-700"}`} onClick={() => onToggleStatus(user)} aria-label={`Set ${user.name} ${user.status === "inactive" ? "active" : "inactive"}`}>{user.status === "inactive" ? "Inactive" : "Active"}</button></td>
            <td className="px-4 py-3 whitespace-nowrap text-gray-600">{user.last_login_at ? new Date(user.last_login_at).toLocaleString() : "Never"}</td>
            <td className="px-4 py-3"><button type="button" className="inline-flex items-center gap-1 whitespace-nowrap text-blue-700 hover:text-blue-900" onClick={() => onPermissions(user)}><ShieldCheck size={15} />{user.permissions_count ?? user.role?.permissions?.length ?? 0} (Details)</button></td>
            <td className="px-4 py-3"><div className="flex items-center justify-center gap-1"><button type="button" title="View" aria-label={`View ${user.name}`} className="rounded-md border border-gray-200 p-2 text-gray-600 hover:bg-gray-100" onClick={() => onView(user)}><Eye size={16} /></button><button type="button" title="Edit" aria-label={`Edit ${user.name}`} className="rounded-md border border-gray-200 p-2 text-gray-600 hover:bg-gray-100" onClick={() => onEdit(user)}><Pencil size={16} /></button><button type="button" title="Delete" aria-label={`Delete ${user.name}`} className="rounded-md border border-red-100 p-2 text-red-600 hover:bg-red-50" onClick={() => onDelete(user)}><Trash2 size={16} /></button></div></td>
          </tr>)}
        </tbody>
      </table>
    </div>
  );
}
