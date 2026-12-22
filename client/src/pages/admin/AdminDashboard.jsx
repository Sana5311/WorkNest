
import {
    FolderKanban,
    Activity,
    CheckCircle,
    Clock,
    Users,
    AlertCircle
} from "lucide-react";

import useProjectStats from "../../hooks/useProjectStats";
import useTaskStats from "../../hooks/useTaskStats";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";

const AdminDashboard = () => {

    const { user } = useAuth();

    // Fetch actual project statistics
    const {
        projects,
        stats: projectStats,
        loading: projectsLoading,
        error: projectsError
    } = useProjectStats();

    // Fetch actual task statistics
    const {
        stats: taskStats,
        loading: tasksLoading,
        error: tasksError
    } = useTaskStats();

    const taskValue = value =>
        tasksLoading || tasksError ? "—" : value;

    // Dashboard statistics
    const stats = [
        {
            title: "Total Projects",
            value: projectsLoading || projectsError
                ? "—"
                : projectStats.total,
            icon: FolderKanban,
            color: "bg-indigo-100 text-indigo-600"
        },
        {
            title: "Active Projects",
            value: projectsLoading || projectsError
                ? "—"
                : projectStats.active,
            icon: Activity,
            color: "bg-blue-100 text-blue-600"
        },
        {
            title: "Completed Projects",
            value: projectsLoading || projectsError
                ? "—"
                : projectStats.completed,
            icon: CheckCircle,
            color: "bg-green-100 text-green-600"
        },
        {
            title: "Pending Tasks",
            value: taskValue(taskStats.pending),
            icon: Clock,
            color: "bg-amber-100 text-amber-600"
        },
        {
            title: "Team Members",
            value: "—",
            icon: Users,
            color: "bg-purple-100 text-purple-600"
        },
        {
            title: "Overdue Tasks",
            value: taskValue(taskStats.overdue),
            icon: AlertCircle,
            color: "bg-red-100 text-red-600"
        }
    ];

    return (

        <DashboardLayout title="Admin Dashboard">

            {/* Welcome Section */}

            <div className="mb-8">

                <h1 className="text-3xl font-bold text-slate-900">
                    Welcome, {user?.name}!
                </h1>

                <p className="text-slate-500 mt-2">
                    Monitor your organization's projects
                    and team performance.
                </p>

            </div>

            {/* Project Error Message */}

            {projectsError && (
                <div className="mb-6 rounded-lg bg-red-50
                                p-4 text-sm text-red-600">
                    {projectsError}
                </div>
            )}

            {/* Task Error Message */}

            {tasksError && (
                <p className="mb-4 text-sm text-red-600">
                    {tasksError}
                </p>
            )}

            {/* Statistics Cards */}

            <div className="grid grid-cols-1 sm:grid-cols-2
                            xl:grid-cols-3 gap-6">

                {stats.map((stat) => {

                    const Icon = stat.icon;

                    return (

                        <div
                            key={stat.title}
                            className="bg-white p-6 rounded-xl
                                       border border-slate-200 shadow-sm"
                        >

                            <div className="flex items-center
                                            justify-between">

                                <div>

                                    <p className="text-sm text-slate-500">
                                        {stat.title}
                                    </p>

                                    <h2 className="text-3xl font-bold
                                                   text-slate-900 mt-2">
                                        {stat.value}
                                    </h2>

                                </div>

                                <div className={`p-3 rounded-xl
                                                ${stat.color}`}>

                                    <Icon size={25} />

                                </div>

                            </div>

                        </div>

                    );
                })}

            </div>

            {/* Recent Projects */}

            <div className="bg-white border border-slate-200
                            rounded-xl p-6 mt-8 shadow-sm">

                <div className="flex items-center justify-between
                                flex-wrap gap-3 mb-5">

                    <h2 className="text-lg font-semibold text-slate-800">
                        Recent Projects
                    </h2>

                    <Link
                        to="/admin/projects"
                        className="text-sm font-medium text-indigo-600
                                   hover:text-indigo-800"
                    >
                        View All Projects
                    </Link>

                </div>

                {projectsLoading ? (

                    <p className="py-10 text-center text-slate-500">
                        Loading projects...
                    </p>

                ) : projectsError ? (

                    <p className="py-10 text-center text-red-600">
                        Unable to load projects.
                    </p>

                ) : projects.length === 0 ? (

                    <div className="flex flex-col items-center
                                    justify-center py-16 text-slate-400">

                        <FolderKanban size={48} />

                        <p className="mt-4">
                            No projects available.
                        </p>

                    </div>

                ) : (

                    <div className="space-y-4">

                        {projects.slice(0, 5).map(project => (

                            <div
                                key={project._id}
                                className="flex flex-wrap items-center
                                           justify-between gap-4
                                           rounded-lg border
                                           border-slate-200 p-4"
                            >

                                <div className="flex items-center gap-3">

                                    <div className="rounded-lg
                                                    bg-indigo-50 p-3
                                                    text-indigo-600">

                                        <FolderKanban size={22} />

                                    </div>

                                    <div>

                                        <h3 className="font-semibold
                                                       text-slate-800">
                                            {project.name}
                                        </h3>

                                        <p className="text-sm text-slate-500">
                                            {project.manager?.name ||
                                                "Not assigned"}
                                        </p>

                                    </div>

                                </div>

                                <div className="flex items-center gap-4">

                                    <span className="rounded-full
                                                     bg-indigo-50
                                                     px-3 py-1 text-xs
                                                     font-medium
                                                     text-indigo-600">
                                        {project.status}
                                    </span>

                                    <span className="text-sm font-semibold
                                                     text-slate-700">
                                        {project.progress ?? 0}%
                                    </span>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </div>

        </DashboardLayout>
    );
};

export default AdminDashboard;
