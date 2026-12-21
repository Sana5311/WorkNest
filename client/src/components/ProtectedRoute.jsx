import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ allowedRoles }) => {

    const { user, loading } = useAuth();

    // Wait until authentication is checked
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-indigo-600 font-semibold">
                    Loading...
                </div>
            </div>
        );
    }

    // Redirect if user is not logged in
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Check whether the user's role is allowed
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return (
            <Navigate
                to={`/${user.role}/dashboard`}
                replace
            />
        );
    }

    // Allow access to the protected page
    return <Outlet />;
};

export default ProtectedRoute;