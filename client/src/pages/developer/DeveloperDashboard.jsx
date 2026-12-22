
import {
    ListTodo,
    Activity,
    ClipboardCheck,
    CheckCircle,
    Calendar,
    FolderKanban
} from "lucide-react";

import useProjectStats from "../../hooks/useProjectStats";
import useTaskStats from "../../hooks/useTaskStats";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";

const DeveloperDashboard = () => {

    const { user } = useAuth();

    // Fetch project statistics
    const {
        stats: projectStats,
        loading: projectsLoading,
        error: projectsError
    } = useProjectStats();

    // Fetch task statistics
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
            title: "My Tasks",
            value: taskValue(taskStats.total),
            icon: ListTodo,
            color: "bg-indigo-100 text-indigo-600"
        },
        {
            title: "In Progress",
            value: taskValue(taskStats.inProgress),
            icon: Activity,
            color: "bg-blue-100 text-blue-600"
        },
        {
            title: "Under Review",
            value: taskValue(taskStats.review),
            icon: ClipboardCheck,
            color: "bg-amber-100 text-amber-600"
        },
        {
            title: "Completed Tasks",
            value: taskValue(taskStats.completed),
            icon: CheckCircle,
            color: "bg-green-100 text-green-600"
        },
        {
            title: "Assigned Projects",
            value: projectsLoading || projectsError
                ? "—"
                : projectStats.total,
            icon: FolderKanban,
            color: "bg-indigo-100 text-indigo-600"
        }
    ];

    return (

        <DashboardLayout title="Developer Dashboard">

            {/* Welcome Section */}

            <div className="mb-8">

                <h1 className="text-3xl font-bold text-slate-900">
                    Welcome, {user?.name}!
                </h1>

                <p className="text-slate-500 mt-2">
                    Track your assigned tasks and daily progress.
                </p>

            </div>

            {/* Project Error Message */}

            {projectsError && (
                <p className="text-sm text-red-600 mb-4">
                    {projectsError}
                </p>
            )}

            {/* Task Error Message */}

            {tasksError && (
                <p className="mb-4 text-sm text-red-600">
                    {tasksError}
                </p>
            )}

            {/* Statistics Cards */}

            <div className="grid grid-cols-1 sm:grid-cols-2
                xl:grid-cols-4 gap-6">

                {stats.map((stat) => {

                    const Icon = stat.icon;

                    return (

                        <div
                            key={stat.title}
                            className="bg-white p-6 rounded-xl
                            border border-slate-200 shadow-sm"
                        >

                            <div className="flex items-center
                                justify-between gap-3">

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

            {/* Upcoming Deadlines */}

            <div className="bg-white border border-slate-200
                rounded-xl p-6 mt-8 shadow-sm">

                <h2 className="text-lg font-semibold text-slate-800">
                    Upcoming Deadlines
                </h2>

                <div className="flex flex-col items-center
                    justify-center py-16 text-slate-400">

                    <Calendar size={48} />

                    <p className="mt-4">
                        Your upcoming deadlines will appear here.
                    </p>

                </div>

            </div>

        </DashboardLayout>
    );
};

export default DeveloperDashboard;
