import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole: "patient" | "doctor";
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { user, role, loading } = useAuth();

  if (loading) return null;

  if (!user) return <Navigate to="/auth" replace />;

  if (role !== requiredRole) {
    // Redirect to the correct dashboard based on actual role
    return <Navigate to={role === "doctor" ? "/" : "/patient"} replace />;
  }

  return <>{children}</>;
}
