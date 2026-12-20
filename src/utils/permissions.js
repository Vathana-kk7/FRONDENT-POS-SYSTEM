import { sidebarMenu } from "../config/sidebarMenu";

const normalize = (value) => String(value ?? "").trim().toLowerCase().replace(/[\s_]+/g, "-");

function roleNames(user) {
  const roles = Array.isArray(user?.roles) ? user.roles : [];
  return [
    user?.role?.name,
    user?.role?.slug,
    typeof user?.role === "string" ? user.role : null,
    user?.role_name,
    ...roles.flatMap((role) => [role?.name, role?.slug, typeof role === "string" ? role : null]),
  ].filter(Boolean).map(normalize);
}

export function isAdministrator(user) {
  return roleNames(user).some((role) => ["admin", "super-admin"].includes(role));
}

function permissionNames(collection) {
  if (!Array.isArray(collection)) return [];
  return collection.flatMap((permission) => {
    if (typeof permission === "string") return [permission];
    if (permission && typeof permission === "object") {
      return [permission.slug, permission.name].filter(Boolean);
    }
    return [];
  }).map(normalize);
}

export function hasPermission(user, required) {
  if (isAdministrator(user)) return true;
  const requiredPermissions = (Array.isArray(required) ? required : [required]).filter(Boolean).map(normalize);
  if (!requiredPermissions.length) return false;

  const permissions = new Set([
    ...permissionNames(user?.permissions),
    ...permissionNames(user?.role?.permissions),
  ]);
  return requiredPermissions.some((permission) => permissions.has(permission));
}

export function filterMenuItems(items, user) {
  return items.reduce((visible, item) => {
    const children = item.children ? filterMenuItems(item.children, user) : undefined;
    const hasDirectAccess = item.permission && hasPermission(user, item.permission);
    if (hasDirectAccess || (children?.length ?? 0) > 0) {
      visible.push({ ...item, ...(children ? { children } : {}) });
    }
    return visible;
  }, []);
}

function flattenMenu(items) {
  return items.flatMap((item) => [
    ...(item.path ? [item] : []),
    ...(item.children ? flattenMenu(item.children) : []),
  ]);
}

export function getPermissionForPath(path) {
  const matched = flattenMenu(sidebarMenu)
    .filter((item) => path === item.path || path.startsWith(`${item.path}/`))
    .sort((left, right) => right.path.length - left.path.length)[0];
  return matched?.permission ?? null;
}

export function getFallbackPath(user, currentPath) {
  return flattenMenu(filterMenuItems(sidebarMenu, user))
    .find((item) => item.path !== currentPath)?.path ?? null;
}
