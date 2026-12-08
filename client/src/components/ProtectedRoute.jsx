import { Navigate, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    const loginPath = allowedRoles.includes("admin") && !allowedRoles.includes("student")
      ? "/admin/login"
      : "/login";
    return <Navigate to={loginPath} state={{ from: location.pathname }} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    const redirectPath = user.role === "admin" ? "/admin" : "/student/dashboard";
    return <Navigate to={redirectPath} replace />;
  }

  return children;
}
