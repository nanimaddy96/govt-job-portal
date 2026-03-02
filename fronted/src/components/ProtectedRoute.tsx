import { Navigate, useLocation } from "react-router-dom";
import { ReactNode } from "react";

interface ProtectedRouteProps {
  children: ReactNode;
  adminOnly?: boolean;
}

export default function ProtectedRoute({
  children,
  adminOnly = false,
}: ProtectedRouteProps) {
  const location = useLocation();
  const token = localStorage.getItem("token");

  if (!token) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  // ✅ Decode token to check role (without external library)
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));

    if (adminOnly && payload.role !== "ADMIN") {
      return <Navigate to="/dashboard" replace />;
    }

  } catch (error) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}