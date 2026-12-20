import { Eye, Pencil, ShieldCheck, Trash2 } from "lucide-react";

const colors = ["bg-indigo-700", "bg-emerald-600", "bg-orange-500", "bg-pink-600", "bg-blue-600", "bg-purple-600"];

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase();
}

export default function RolesTable({ roles, isLoading, onView, onEdit, onDelete, onPermissions, onToggleActive }) {
  return (
    <div className="mt-5 max-h-[560px] overflow-auto rounded-xl border border-gray-200 bg-white shadow-sm">
      <table className="w-full min-w-[1050px] text-left text-sm">
        <thead className="sticky top-0 z-10 bg-gray-50 text-gray-600"><tr><th className="px-4 py-3"><input type="checkbox" aria-label="Select all roles" /></th>{["Role Name", "Department", "Current Status", "Permissions Count", "Assigned Users", "Last Modified", "Actions"].map((heading) => <th key={heading} className="whitespace-nowrap px-4 py-3 font-semibold">{heading}</th>)}</tr></thead>
        <tbody className="divide-y divide-gray-100">
          {isLoading && <tr><td colSpan="8" className="px-4 py-12 text-center text-gray-500">Loading roles...</td></tr>}
          {!isLoading && roles.length === 0 && <tr><td colSpan="8" className="px-4 py-12 text-center text-gray-500">No roles match these filters.</td></tr>}
          {!isLoading && roles.map((role, index) => {
            const assigned = role.users ?? [];
            return <tr key={role.id} className="dark-table-row hover:bg-gray-50">
              <td className="px-4 py-3"><input type="checkbox" aria-label={`Select ${role.name}`} /></td>
              <td className="px-4 py-3"><div className="flex min-w-[170px] items-center gap-3"><div className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold text-white ${colors[index % colors.length]}`}>{initials(role.name)}</div><span className="font-medium text-gray-900">{role.name}</span></div></td>
              <td className="px-4 py-3 text-gray-700">{role.department || "—"}</td>
              <td className="px-4 py-3"><button type="button" className={`rounded-full px-3 py-1 text-xs font-semibold ${role.is_active ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600"}`} onClick={() => onToggleActive(role)}>{role.is_active ? "Active" : "Inactive"}</button></td>
              <td className="px-4 py-3"><button type="button" className="inline-flex items-center gap-1 whitespace-nowrap text-blue-700 hover:text-blue-900" onClick={() => onPermissions(role)}><ShieldCheck size={15} />{role.permissions_count ?? role.permissions?.length ?? 0} (Details)</button></td>
              <td className="px-4 py-3"><div className="flex items-center gap-2"><div className="flex -space-x-2">{assigned.slice(0, 3).map((user) => <span key={user.id} title={user.name} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-indigo-100 text-[10px] font-semibold text-indigo-800">{initials(user.name)}</span>)}</div><span className="whitespace-nowrap text-gray-700">{role.users_count ?? assigned.length} users</span></div></td>
              <td className="px-4 py-3 whitespace-nowrap text-gray-600">{role.updated_at ? new Date(role.updated_at).toLocaleDateString() : "—"}</td>
              <td className="px-4 py-3"><div className="flex items-center justify-center gap-1"><button type="button" title="View" aria-label={`View ${role.name}`} className="rounded-md border border-gray-200 p-2 text-gray-600 hover:bg-gray-100" onClick={() => onView(role)}><Eye size={16} /></button><button type="button" title="Edit" aria-label={`Edit ${role.name}`} className="rounded-md border border-gray-200 p-2 text-gray-600 hover:bg-gray-100" onClick={() => onEdit(role)}><Pencil size={16} /></button><button type="button" title="Delete" aria-label={`Delete ${role.name}`} className="rounded-md border border-red-100 p-2 text-red-600 hover:bg-red-50" onClick={() => onDelete(role)}><Trash2 size={16} /></button></div></td>
            </tr>;
          })}
        </tbody>
      </table>
    </div>
  );
}
