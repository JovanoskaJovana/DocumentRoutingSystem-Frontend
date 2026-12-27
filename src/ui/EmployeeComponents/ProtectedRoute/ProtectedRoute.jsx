import useAuth from "../../../hooks/useAuth";
import { Navigate, Outlet } from "react-router";
import { Loader2 } from "lucide-react";

const ProtectedRoute = () => {
    const { isLoggedIn, loading } = useAuth();

    if (loading) {
        return (
            <div className="h-full grid place-items-center text-slate-400">
                <Loader2 className="animate-spin" />
            </div>
        );
    }

    if (!isLoggedIn) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
