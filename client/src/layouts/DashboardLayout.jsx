import { useNotifications } from "../context/NotificationContext";
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import {
    Layers,
    LayoutDashboard,
    FolderKanban,
    ListTodo,
    Users,
    BarChart3,
    Activity,
    LogOut,
    Menu,
    X,
    Bell,
    ChevronDown
} from "lucide-react";

import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

// Display names for roles
const roleNames = {
    admin: "Administrator",
    manager: "Project Manager",
    developer: "Developer"
};

// Sidebar menu for each role
const menuItems = {

    admin: [
        {
            name: "Dashboard",
            icon: LayoutDashboard,
            path: "/admin/dashboard"
        },
        {
            name: "Projects",
            icon: FolderKanban,
            path: "/admin/projects"
        },
        {
            name: "Tasks",
            icon: ListTodo,
            path: "/admin/tasks"
        },
        {
            name: "Team Members",
            icon: Users,
            path: "/admin/team"
        },
        {
            name: "Analytics",
            icon: BarChart3,
            path: "/admin/analytics"
        },
        {
            name: "Activity Logs",
            icon: Activity,
            path: "/admin/activity"
        }
    ],

    manager: [
        {
            name: "Dashboard",
            icon: LayoutDashboard,
            path: "/manager/dashboard"
        },
        {
            name: "My Projects",
            icon: FolderKanban,
            path: "/manager/projects"
        },
        {
            name: "Tasks",
            icon: ListTodo,
            path: "/manager/tasks"
        },
        {
            name: "Team Members",
            icon: Users,
            path: "/manager/team"
        },
        {
            name: "Analytics",
            icon: BarChart3,
            path: "/manager/analytics"
        }
    ],

    developer: [
        {
            name: "Dashboard",
            icon: LayoutDashboard,
            path: "/developer/dashboard"
        },
        {
            name: "My Projects",
            icon: FolderKanban,
            path: "/developer/projects"
        },
        {
            name: "My Tasks",
            icon: ListTodo,
            path: "/developer/tasks"
        },
        {
            name: "My Performance",
            icon: BarChart3,
            path: "/developer/performance"
        }
    ]
};


const DashboardLayout = ({
    children,
    title = "Dashboard"
}) => {

    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { unread } = useNotifications();

    // Mobile sidebar state
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Profile dropdown state
    const [profileOpen, setProfileOpen] = useState(false);

    const role = user?.role || "developer";

    const menus = [...(menuItems[role] || []), ...(role === "manager" ? [{ name: "Activity Logs", icon: Activity, path: "/manager/activity" }] : []), { name: "Notifications", icon: Bell, path: `/${role}/notifications` }];

    // Get first letter of user's name
    const initial = user?.name?.charAt(0).toUpperCase() || "U";

    // Handle logout
    const handleLogout = () => {

        logout();

        toast.success("Logged out successfully");

        navigate("/login", {
            replace: true
        });
    };

    return (

        <div className="min-h-screen bg-slate-50">

            {/* Mobile Sidebar Overlay */}

            {sidebarOpen && (

                <div
                    className="fixed inset-0 bg-black/50
                    z-30 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />

            )}


            {/* Sidebar */}

            <aside
                className={`fixed top-0 left-0 h-screen
                w-64 bg-slate-900 text-white z-40
                flex flex-col transition-transform duration-300
                ${sidebarOpen
                    ? "translate-x-0"
                    : "-translate-x-full"}
                lg:translate-x-0`}
            >

                {/* Logo */}

                <div className="flex items-center justify-between
                    p-6 border-b border-slate-800">

                    <div className="flex items-center gap-3">

                        <div className="bg-indigo-600
                            p-2.5 rounded-xl">

                            <Layers size={25} />

                        </div>

                        <div>

                            <h1 className="text-xl font-bold">
                                WorkNest
                            </h1>

                            <p className="text-xs text-slate-400">
                                Workspace
                            </p>

                        </div>

                    </div>

                    <button
                        type="button"
                        aria-label="Close sidebar"
                        onClick={() => setSidebarOpen(false)}
                        className="lg:hidden text-slate-400"
                    >
                        <X size={22} />
                    </button>

                </div>


                {/* Navigation */}

                <nav className="flex-1 overflow-y-auto p-4">

                    <p className="text-xs font-semibold
                        text-slate-500 uppercase
                        tracking-wider px-3 mb-4">

                        Workspace

                    </p>

                    <div className="space-y-2">

                        {menus.map((item) => {

                            const Icon = item.icon;

                            return (

                                <NavLink
                                    key={item.name}
                                    to={item.path}
                                    onClick={() =>
                                        setSidebarOpen(false)
                                    }
                                    className={({ isActive }) =>
                                        `flex items-center gap-3
                                        px-4 py-3 rounded-lg
                                        text-sm transition-colors
                                        ${isActive
                                            ? "bg-indigo-600 text-white"
                                            : "text-slate-300 hover:bg-slate-800"
                                        }`
                                    }
                                >

                                    <Icon size={20} />

                                    <span>{item.name}</span>

                                </NavLink>

                            );

                        })}

                    </div>

                </nav>


                {/* Sidebar User Profile */}

                <div className="p-4 border-t border-slate-800">

                    <div className="flex items-center gap-3
                        px-2 mb-4">

                        <div className="w-10 h-10 rounded-full
                            bg-indigo-600 flex items-center
                            justify-center font-bold shrink-0">

                            {initial}

                        </div>

                        <div className="min-w-0">

                            <p className="font-semibold text-sm truncate">
                                {user?.name}
                            </p>

                            <p className="text-xs text-slate-400">
                                {roleNames[role]}
                            </p>

                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3
                        px-4 py-3 text-slate-300 rounded-lg
                        hover:bg-slate-800 hover:text-red-400
                        transition-colors"
                    >

                        <LogOut size={20} />

                        <span className="text-sm">
                            Logout
                        </span>

                    </button>

                </div>

            </aside>


            {/* Main Content */}

            <div className="lg:ml-64 min-h-screen">

                {/* Top Header */}

                <header className="sticky top-0 z-20 bg-white
                    border-b border-slate-200 px-4
                    sm:px-6 py-4 flex items-center
                    justify-between">

                    <div className="flex items-center gap-4">

                        <button
                            type="button"
                            aria-label="Open sidebar"
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden text-slate-700"
                        >
                            <Menu size={25} />
                        </button>

                        <h2 className="text-xl font-semibold
                            text-slate-800">

                            {title}

                        </h2>

                    </div>


                    {/* Header Right Section */}

                    <div className="flex items-center gap-4">

                        <button type="button" aria-label={`Notifications, ${unread} unread`} onClick={() => navigate(`/${role}/notifications`)} className="relative text-slate-600 hover:bg-slate-100 p-2 rounded-lg">
                            <Bell size={22} />
                            {unread > 0 && <span className="absolute -top-1 -right-1 rounded-full bg-red-600 text-white text-[10px] min-w-[18px] px-1 py-0.5">{unread > 99 ? "99+" : unread}</span>}
                        </button>

                        {/* Profile Dropdown */}

                        <div className="relative">

                            <button
                                type="button"
                                aria-label="User profile"
                                aria-expanded={profileOpen}
                                onClick={() =>
                                    setProfileOpen(!profileOpen)
                                }
                                className="flex items-center gap-2"
                            >

                                <div className="w-9 h-9 rounded-full
                                    bg-indigo-100 text-indigo-700
                                    flex items-center justify-center
                                    font-semibold">

                                    {initial}

                                </div>

                                <div className="hidden sm:block text-left">

                                    <p className="text-sm font-semibold
                                        text-slate-800">

                                        {user?.name}

                                    </p>

                                    <p className="text-xs text-slate-500">

                                        {roleNames[role]}

                                    </p>

                                </div>

                                <ChevronDown
                                    size={16}
                                    className="text-slate-500"
                                />

                            </button>


                            {profileOpen && (

                                <div className="absolute right-0
                                    mt-3 w-64 bg-white rounded-xl
                                    shadow-lg border border-slate-200
                                    overflow-hidden">

                                    <div className="p-4
                                        border-b border-slate-100">

                                        <p className="font-semibold
                                            text-slate-800">

                                            {user?.name}

                                        </p>

                                        <p className="text-xs
                                            text-slate-500 mt-1 break-all">

                                            {user?.email}

                                        </p>

                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="w-full flex items-center
                                        gap-3 p-4 text-red-600
                                        hover:bg-red-50 text-sm"
                                    >

                                        <LogOut size={18} />

                                        Logout

                                    </button>

                                </div>

                            )}

                        </div>

                    </div>

                </header>


                {/* Dashboard Page Content */}

                <main className="p-4 sm:p-6">

                    {children}

                </main>

            </div>

        </div>
    );
};

export default DashboardLayout;