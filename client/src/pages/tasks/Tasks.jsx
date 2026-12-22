import { useSearchParams } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import { Plus, Search, ListTodo } from "lucide-react";
import toast from "react-hot-toast";

import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";

import TaskForm from "../../components/tasks/TaskForm";
import TaskCard from "../../components/tasks/TaskCard";
import TaskDetails from "../../components/tasks/TaskDetails";

import { getTasks, deleteTask } from "../../services/taskService";
import { getProjects } from "../../services/projectService";
const Tasks = () => {

    const { user } = useAuth();

    const canManage = ["admin", "manager"].includes(user?.role);

    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("All");
    const [priority, setPriority] = useState("All");
    const [projectFilter, setProjectFilter] = useState("All");
    const [sort, setSort] = useState("newest");

    const [showForm, setShowForm] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [params, setParams] = useSearchParams();
    const viewTask = params.get("task");
    const setViewTask = id => setParams(id ? { task: id } : {});

    const [page, setPage] = useState(1);
    const pageSize = 6;

    const load = useCallback(async () => {

        try {

            setLoading(true);
            setError("");

            const [taskData, projectData] = await Promise.all([
                getTasks(),
                getProjects()
            ]);

            setTasks(taskData.tasks || []);
            setProjects(projectData.projects || []);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to load tasks"
            );

        } finally {
            setLoading(false);
        }

    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const filteredTasks = tasks.filter(task => {

        const keyword = search.trim().toLowerCase();

        const matchesSearch =
            task.title.toLowerCase().includes(keyword) ||
            task.description.toLowerCase().includes(keyword);

        return matchesSearch &&
            (status === "All" || task.status === status) &&
            (priority === "All" || task.priority === priority) &&
            (projectFilter === "All" ||
             task.project?._id === projectFilter);

    }).sort((a, b) => {

        if (sort === "deadline") {
            return new Date(a.deadline) - new Date(b.deadline);
        }

        if (sort === "title") {
            return a.title.localeCompare(b.title);
        }

        return new Date(b.createdAt) - new Date(a.createdAt);
    });

    const totalPages = Math.max(
        1,
        Math.ceil(filteredTasks.length / pageSize)
    );

    const currentPage = Math.min(page, totalPages);

    const visibleTasks = filteredTasks.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const stats = [
        { title: "Total Tasks", value: tasks.length },
        {
            title: "In Progress",
            value: tasks.filter(t => t.status === "In Progress").length
        },
        {
            title: "Under Review",
            value: tasks.filter(t => t.status === "Review").length
        },
        {
            title: "Completed",
            value: tasks.filter(t => t.status === "Completed").length
        }
    ];

    const handleDelete = async task => {

        if (!window.confirm(`Delete "${task.title}"?`)) return;

        try {

            await deleteTask(task._id);

            toast.success("Task deleted");

            await load();

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Unable to delete task"
            );
        }
    };

    const filterClass =
        "rounded-lg border border-slate-200 bg-white p-3 text-sm";

    return (

        <DashboardLayout title={canManage ? "Tasks" : "My Tasks"}>

            <div className="space-y-6">

                <div className="flex flex-wrap justify-between gap-4">

                    <div>
                        <h1 className="text-2xl font-bold">
                            {canManage ? "Task Management" : "My Tasks"}
                        </h1>

                        <p className="text-sm text-slate-500">
                            Track and manage project tasks
                        </p>
                    </div>

                    {canManage && (

                        <button
                            onClick={() => {
                                setEditingTask(null);
                                setShowForm(true);
                            }}
                            disabled={loading || Boolean(error)}
                            className="flex items-center gap-2
                                       bg-indigo-600 text-white
                                       rounded-lg px-4 py-2
                                       disabled:opacity-50"
                        >
                            <Plus size={20} />
                            New Task
                        </button>

                    )}

                </div>

                {/* Statistics */}

                <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">

                    {stats.map(stat => (

                        <div
                            key={stat.title}
                            className="bg-white border border-slate-200
                                       rounded-xl p-5"
                        >
                            <p className="text-sm text-slate-500">
                                {stat.title}
                            </p>

                            <h2 className="text-3xl font-bold mt-2">
                                {loading || error ? "—" : stat.value}
                            </h2>
                        </div>

                    ))}

                </div>

                {/* Filters */}

                <div className="flex flex-wrap gap-3">

                    <div className="relative flex-1 basis-48">

                        <Search
                            size={18}
                            className="absolute left-3 top-3.5 text-slate-400"
                        />

                        <input
                            placeholder="Search tasks..."
                            value={search}
                            onChange={e => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            className="w-full rounded-lg border
                                       border-slate-200 bg-white
                                       p-3 pl-10 text-sm"
                        />

                    </div>

                    <select
                        value={status}
                        onChange={e => {
                            setStatus(e.target.value);
                            setPage(1);
                        }}
                        className={filterClass}
                    >
                        <option value="All">All Statuses</option>
                        <option>To Do</option>
                        <option>In Progress</option>
                        <option>Review</option>
                        <option>Completed</option>
                    </select>

                    <select
                        value={priority}
                        onChange={e => {
                            setPriority(e.target.value);
                            setPage(1);
                        }}
                        className={filterClass}
                    >
                        <option value="All">All Priorities</option>
                        <option>Low</option>
                        <option>Medium</option>
                        <option>High</option>
                    </select>

                    <select
                        value={projectFilter}
                        onChange={e => {
                            setProjectFilter(e.target.value);
                            setPage(1);
                        }}
                        className={filterClass}
                    >
                        <option value="All">All Projects</option>

                        {projects.map(project => (
                            <option
                                key={project._id}
                                value={project._id}
                            >
                                {project.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={sort}
                        onChange={e => {
                            setSort(e.target.value);
                            setPage(1);
                        }}
                        className={filterClass}
                    >
                        <option value="newest">Newest First</option>
                        <option value="deadline">Nearest Deadline</option>
                        <option value="title">Title A-Z</option>
                    </select>

                </div>

                {/* Task Cards */}

                {loading ? (

                    <p className="text-center py-16">
                        Loading tasks...
                    </p>

                ) : error ? (

                    <div className="bg-red-50 rounded-lg p-5">

                        <p className="text-red-600">{error}</p>

                        <button onClick={load} className="mt-3">
                            Try Again
                        </button>

                    </div>

                ) : visibleTasks.length === 0 ? (

                    <div className="text-center py-16 bg-white rounded-xl">

                        <ListTodo
                            size={48}
                            className="mx-auto text-slate-300"
                        />

                        <p className="mt-3 text-slate-500">
                            No tasks found
                        </p>

                    </div>

                ) : (

                    <div className="grid grid-cols-1 lg:grid-cols-2
                                    2xl:grid-cols-3 gap-5">

                        {visibleTasks.map(task => (

                            <TaskCard
                                key={task._id}
                                task={task}
                                canManage={canManage}
                                onView={task => setViewTask(task._id)}
                                onEdit={task => {
                                    setEditingTask(task);
                                    setShowForm(true);
                                }}
                                onDelete={handleDelete}
                            />

                        ))}

                    </div>

                )}

                {!loading && !error && filteredTasks.length > 0 && (

                    <div className="flex justify-end items-center gap-3">

                        <button
                            disabled={currentPage === 1}
                            onClick={() => setPage(currentPage - 1)}
                            className="border rounded-lg px-3 py-2
                                       disabled:opacity-40"
                        >
                            Previous
                        </button>

                        <span>{currentPage} / {totalPages}</span>

                        <button
                            disabled={currentPage === totalPages}
                            onClick={() => setPage(currentPage + 1)}
                            className="border rounded-lg px-3 py-2
                                       disabled:opacity-40"
                        >
                            Next
                        </button>

                    </div>

                )}

            </div>

            {showForm && (

                <TaskForm
                    task={editingTask}
                    projects={projects}
                    onClose={() => setShowForm(false)}
                    onSuccess={() => {
                        setShowForm(false);
                        load();
                    }}
                />

            )}

            {viewTask && (

                <TaskDetails
                    taskId={viewTask}
                    onClose={() => setViewTask(null)}
                    onChanged={load}
                />

            )}

        </DashboardLayout>
    );
};

export default Tasks;