import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import { Toaster } from "react-hot-toast";

// Authentication
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

// Authentication pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Dashboard pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManagerDashboard from "./pages/manager/ManagerDashboard";
import DeveloperDashboard from "./pages/developer/DeveloperDashboard";


// Common loading component
const LoadingScreen = () => {
    return (
        <div className="min-h-screen flex items-center
            justify-center bg-slate-50">

            <p className="text-indigo-600 font-semibold">
                Loading...
            </p>

        </div>
    );
};


// Redirect users according to authentication status
const HomeRedirect = () => {

    const { user, loading } = useAuth();

    if (loading) {
        return <LoadingScreen />;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return (
        <Navigate
            to={`/${user.role}/dashboard`}
            replace
        />
    );
};


// Prevent logged-in users from accessing login/register
const PublicRoute = ({ children }) => {

    const { user, loading } = useAuth();

    if (loading) {
        return <LoadingScreen />;
    }

    if (user) {
        return (
            <Navigate
                to={`/${user.role}/dashboard`}
                replace
            />
        );
    }

    return children;
};


// Main application
function App() {

    return (

        <BrowserRouter>

            <AuthProvider>

                {/* Toast Notifications */}

                <Toaster
                    position="top-right"
                    toastOptions={{
                        duration: 3000
                    }}
                />


                <Routes>

                    {/* Home Route */}

                    <Route
                        path="/"
                        element={<HomeRedirect />}
                    />


                    {/* Public Routes */}

                    <Route
                        path="/login"
                        element={
                            <PublicRoute>
                                <Login />
                            </PublicRoute>
                        }
                    />

                    <Route
                        path="/register"
                        element={
                            <PublicRoute>
                                <Register />
                            </PublicRoute>
                        }
                    />


                    {/* Admin Protected Routes */}

                    <Route
                        element={
                            <ProtectedRoute
                                allowedRoles={["admin"]}
                            />
                        }
                    >

                        <Route
                            path="/admin/dashboard"
                            element={<AdminDashboard />}
                        />

                    </Route>


                    {/* Manager Protected Routes */}

                    <Route
                        element={
                            <ProtectedRoute
                                allowedRoles={["manager"]}
                            />
                        }
                    >

                        <Route
                            path="/manager/dashboard"
                            element={<ManagerDashboard />}
                        />

                    </Route>


                    {/* Developer Protected Routes */}

                    <Route
                        element={
                            <ProtectedRoute
                                allowedRoles={["developer"]}
                            />
                        }
                    >

                        <Route
                            path="/developer/dashboard"
                            element={<DeveloperDashboard />}
                        />

                    </Route>


                    {/* Invalid URL Redirect */}

                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />

                </Routes>

            </AuthProvider>

        </BrowserRouter>
    );
}

export default App;