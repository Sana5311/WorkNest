import {
    FolderKanban,
    Activity,
    CheckCircle,
    Clock,
    Users,
    AlertCircle
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";

const AdminDashboard = () => {

    const { user } = useAuth();

    // Dashboard statistics
    const stats = [
        {
            title: "Total Projects",
            value: "—",
            icon: FolderKanban,
            color: "bg-indigo-100 text-indigo-600"
        },
        {
            title: "Active Projects",
            value: "—",
            icon: Activity,
            color: "bg-blue-100 text-blue-600"
        },
        {
            title: "Completed Projects",
            value: "—",
            icon: CheckCircle,
            color: "bg-green-100 text-green-600"
        },
        {
            title: "Pending Tasks",
            value: "—",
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
            value: "—",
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

                <h2 className="text-lg font-semibold text-slate-800">
                    Recent Projects
                </h2>

                <div className="flex flex-col items-center
                    justify-center py-16 text-slate-400">

                    <FolderKanban size={48} />

                    <p className="mt-4">
                        Project data will appear here.
                    </p>

                </div>

            </div>

        </DashboardLayout>
    );
};

export default AdminDashboard;