import { Navigate, useLocation } from "react-router-dom";
import { useAuthContext } from "../context/AuthContext";
import { getFallbackPath, getPermissionForPath, hasPermission } from "../utils/permissions";

export default function PermissionRoute({ path, children }) {
  const { user } = useAuthContext();
  const location = useLocation();
  const permission = getPermissionForPath(path);

  if (permission && hasPermission(user, permission)) {
    return children;
  }

  const fallbackPath = getFallbackPath(user, location.pathname);
  if (fallbackPath && fallbackPath !== location.pathname) {
    return <Navigate to={fallbackPath} replace />;
  }

  return (
    <section className="flex min-h-[50vh] flex-col items-center justify-center text-center">
      <h1 className="text-xl font-semibold text-gray-900">Access denied</h1>
      <p className="mt-2 text-sm text-gray-600">Your account does not have permission to view this page.</p>
    </section>
  );
}
