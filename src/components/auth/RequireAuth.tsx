import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export function RequireAuth() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <p className="full-screen-message">Carregando...</p>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return <Outlet />;
}