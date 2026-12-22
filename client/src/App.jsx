import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Projects from "./pages/projects/Projects";
import Tasks from "./pages/tasks/Tasks";
import { WorkspaceDashboard, AnalyticsPage, TeamPage, NotificationsPage, ActivityPage } from "./pages/workspace/WorkspacePages";

function HomeRedirect() {
    const { user, loading } = useAuth();
    if (loading) return <p className="p-8 text-center">Loading…</p>;
    return <Navigate to={user ? `/${user.role}/dashboard` : "/login"} replace />;
}
function PublicRoute({ children }) {
    const { user, loading } = useAuth();
    if (loading) return <p className="p-8 text-center">Loading…</p>;
    return user ? <Navigate to={`/${user.role}/dashboard`} replace /> : children;
}
export default function App() {
    return <BrowserRouter><AuthProvider><NotificationProvider>
        <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
        <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
            {["admin", "manager", "developer"].map(role => <Route key={role} element={<ProtectedRoute allowedRoles={[role]} />}>
                <Route path={`/${role}/dashboard`} element={<WorkspaceDashboard />} />
                <Route path={`/${role}/projects`} element={<Projects />} />
                <Route path={`/${role}/tasks`} element={<Tasks />} />
                <Route path={`/${role}/notifications`} element={<NotificationsPage />} />
                <Route path={`/${role}/${role === "developer" ? "performance" : "analytics"}`} element={<AnalyticsPage />} />
                {role !== "developer" && <><Route path={`/${role}/team`} element={<TeamPage />} /><Route path={`/${role}/activity`} element={<ActivityPage />} /></>}
            </Route>)}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    </NotificationProvider></AuthProvider></BrowserRouter>;
}
