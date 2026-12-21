import { useEffect, useState, useMemo, useCallback } from "react";


import {
    Plus,
    Search,
    FolderKanban,
    Activity,
    CheckCircle,
    Clock,
    LoaderCircle,
    RefreshCw,
    Trash2
} from "lucide-react";

import toast from "react-hot-toast";

import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";

import ProjectCard from "../../components/projects/ProjectCard";
import ProjectForm from "../../components/projects/ProjectForm";
import ProjectDetails from "../../components/projects/ProjectDetails";

import {
    getProjects,
    deleteProject
} from "../../services/projectService";

const Projects = () => {

    const { user } = useAuth();

    const isAdmin = user?.role === "admin";
    const canEdit = ["admin", "manager"].includes(user?.role);

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [priorityFilter, setPriorityFilter] = useState("All");
    const [sortBy, setSortBy] = useState("newest");

    const [showForm, setShowForm] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [viewingProject, setViewingProject] = useState(null);

    const [deletingProject, setDeletingProject] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const [page, setPage] = useState(1);
    const pageSize = 6;

    // Fetch projects from backend
    const fetchProjects = useCallback(async () => {

        try {
            setLoading(true);
            setError("");

            const data = await getProjects();

            setProjects(data.projects || []);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Failed to load projects"
            );

        } finally {
            setLoading(false);
        }

    }, []);

    useEffect(() => {
        fetchProjects();
    }, [fetchProjects]);

    // Project statistics
    const today = new Date().toISOString().slice(0, 10);

    const stats = [
        {
            title: "Total Projects",
            value: projects.length,
            icon: FolderKanban,
            color: "bg-indigo-50 text-indigo-600"
        },
        {
            title: "In Progress",
            value: projects.filter(
                p => p.status === "In Progress"
            ).length,
            icon: Activity,
            color: "bg-blue-50 text-blue-600"
        },
        {
            title: "Completed",
            value: projects.filter(
                p => p.status === "Completed"
            ).length,
            icon: CheckCircle,
            color: "bg-green-50 text-green-600"
        },
        {
            title: "Overdue",
            value: projects.filter(
                p => p.status !== "Completed" &&
                     p.deadline &&
                     p.deadline.slice(0, 10) < today
            ).length,
            icon: Clock,
            color: "bg-red-50 text-red-600"
        }
    ];

    // Search, filter and sort
    const filteredProjects = useMemo(() => {

        const keyword = search.trim().toLowerCase();

        let result = projects.filter(project => {

            const matchesSearch =
                project.name.toLowerCase().includes(keyword) ||
                project.description.toLowerCase().includes(keyword) ||
                (project.manager?.name || "")
                    .toLowerCase().includes(keyword);

            const matchesStatus =
                statusFilter === "All" ||
                project.status === statusFilter;

            const matchesPriority =
                priorityFilter === "All" ||
                project.priority === priorityFilter;

            return matchesSearch &&
                   matchesStatus &&
                   matchesPriority;
        });

        result.sort((a, b) => {

            if (sortBy === "oldest") {
                return new Date(a.createdAt) - new Date(b.createdAt);
            }

            if (sortBy === "deadline") {
                return new Date(a.deadline) - new Date(b.deadline);
            }

            if (sortBy === "name") {
                return a.name.localeCompare(b.name);
            }

            return new Date(b.createdAt) - new Date(a.createdAt);

        });

        return result;

    }, [projects, search, statusFilter, priorityFilter, sortBy]);

    // Pagination
    const totalPages = Math.max(
        1,
        Math.ceil(filteredProjects.length / pageSize)
    );

    const currentPage = Math.min(page, totalPages);

    const visibleProjects = filteredProjects.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    // Open create form
    const handleCreate = () => {
        setEditingProject(null);
        setShowForm(true);
    };

    // Open edit form
    const handleEdit = (project) => {
        setEditingProject(project);
        setShowForm(true);
    };

    // Close form
    const handleCloseForm = () => {
        setShowForm(false);
        setEditingProject(null);
    };

    // Refresh after creating or editing
    const handleSuccess = () => {
        handleCloseForm();
        fetchProjects();
    };

    // Delete project
    const handleDelete = async () => {

        if (!deletingProject || deleting) return;

        try {
            setDeleting(true);

            await deleteProject(deletingProject._id);

            toast.success("Project deleted successfully");

            setDeletingProject(null);

            await fetchProjects();

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Failed to delete project"
            );

        } finally {
            setDeleting(false);
        }
    };

    const filterClass =
        "rounded-lg border border-slate-200 bg-white " +
        "px-3 py-2.5 text-sm outline-none " +
        "focus:border-indigo-500";

    return (

        <DashboardLayout title={isAdmin ? "Projects" : "My Projects"}>

            <div className="space-y-6">

                {/* Page heading */}
                <div className="flex flex-wrap items-center
                                justify-between gap-4">

                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            {isAdmin ? "Projects" : "My Projects"}
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Manage and monitor your projects
                        </p>
                    </div>

                    {isAdmin && (
                        <button
                            onClick={handleCreate}
                            className="flex items-center gap-2
                                       rounded-lg bg-indigo-600
                                       px-4 py-2.5 font-medium
                                       text-white hover:bg-indigo-700"
                        >
                            <Plus size={20} />
                            New Project
                        </button>
                    )}

                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 gap-4
                                sm:grid-cols-2 xl:grid-cols-4">

                    {stats.map(stat => {

                        const Icon = stat.icon;

                        return (

                            <div
                                key={stat.title}
                                className="rounded-xl border
                                           border-slate-200
                                           bg-white p-5 shadow-sm"
                            >

                                <div className="flex items-center
                                                justify-between">

                                    <p className="text-sm text-slate-500">
                                        {stat.title}
                                    </p>

                                    <div className={`rounded-lg p-2
                                                    ${stat.color}`}>
                                        <Icon size={20} />
                                    </div>

                                </div>

                                <p className="mt-3 text-3xl
                                              font-bold text-slate-900">
                                    {loading || error ? "—" : stat.value}
                                </p>

                            </div>

                        );
                    })}

                </div>

                {/* Search and filters */}
                <div className="flex flex-wrap gap-3
                                rounded-xl border border-slate-200
                                bg-white p-4">

                    <div className="relative min-w-0
                                    flex-1 basis-64">

                        <Search
                            size={18}
                            className="absolute left-3 top-3
                                       text-slate-400"
                        />

                        <input
                            type="search"
                            aria-label="Search projects"
                            placeholder="Search projects..."
                            value={search}
                            onChange={e => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            className="w-full rounded-lg border
                                       border-slate-200 py-2.5
                                       pl-10 pr-3 text-sm
                                       outline-none
                                       focus:border-indigo-500"
                        />

                    </div>

                    <select
                        aria-label="Filter by status"
                        value={statusFilter}
                        onChange={e => {
                            setStatusFilter(e.target.value);
                            setPage(1);
                        }}
                        className={filterClass}
                    >
                        <option value="All">All Statuses</option>
                        <option value="Not Started">Not Started</option>
                        <option value="In Progress">In Progress</option>
                        <option value="On Hold">On Hold</option>
                        <option value="Completed">Completed</option>
                    </select>

                    <select
                        aria-label="Filter by priority"
                        value={priorityFilter}
                        onChange={e => {
                            setPriorityFilter(e.target.value);
                            setPage(1);
                        }}
                        className={filterClass}
                    >
                        <option value="All">All Priorities</option>
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                    </select>

                    <select
                        aria-label="Sort projects"
                        value={sortBy}
                        onChange={e => {
                            setSortBy(e.target.value);
                            setPage(1);
                        }}
                        className={filterClass}
                    >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="deadline">Nearest Deadline</option>
                        <option value="name">Name A-Z</option>
                    </select>

                    <button
                        onClick={fetchProjects}
                        aria-label="Refresh projects"
                        title="Refresh projects"
                        disabled={loading}
                        className="rounded-lg border border-slate-200
                                   p-2.5 text-slate-500
                                   hover:bg-slate-50"
                    >
                        <RefreshCw size={19} />
                    </button>

                </div>

                {/* Loading, error and empty states */}
                {loading ? (

                    <div className="flex items-center
                                    justify-center gap-2 py-20
                                    text-indigo-600">

                        <LoaderCircle className="animate-spin" />
                        Loading projects...

                    </div>

                ) : error ? (

                    <div className="rounded-xl border border-red-200
                                    bg-red-50 p-6 text-center">

                        <p className="text-red-600">{error}</p>

                        <button
                            onClick={fetchProjects}
                            className="mt-3 font-medium text-indigo-600"
                        >
                            Try Again
                        </button>

                    </div>

                ) : filteredProjects.length === 0 ? (

                    <div className="rounded-xl border border-slate-200
                                    bg-white py-16 text-center">

                        <FolderKanban
                            size={48}
                            className="mx-auto text-slate-300"
                        />

                        <h3 className="mt-4 text-lg font-semibold">
                            No projects found
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            {projects.length === 0
                                ? "No projects are available."
                                : "Try changing your search or filters."}
                        </p>

                    </div>

                ) : (

                    <>

                        {/* Project cards */}
                        <div className="grid grid-cols-1 gap-5
                                        lg:grid-cols-2 2xl:grid-cols-3">

                            {visibleProjects.map(project => (

                                <ProjectCard
                                    key={project._id}
                                    project={project}
                                    canEdit={canEdit}
                                    canDelete={isAdmin}
                                    onEdit={handleEdit}
                                    onDelete={setDeletingProject}
                                    onView={setViewingProject}
                                />

                            ))}

                        </div>

                        {/* Pagination */}
                        <div className="flex flex-wrap items-center
                                        justify-between gap-3">

                            <p className="text-sm text-slate-500">
                                Showing {(currentPage - 1) * pageSize + 1}
                                {"–"}
                                {Math.min(
                                    currentPage * pageSize,
                                    filteredProjects.length
                                )}
                                {" of "}
                                {filteredProjects.length} projects
                            </p>

                            <div className="flex items-center gap-3">

                                <button
                                    disabled={currentPage === 1}
                                    onClick={() => setPage(currentPage - 1)}
                                    className="rounded-lg border
                                               border-slate-200 bg-white
                                               px-3 py-2 text-sm
                                               disabled:opacity-40"
                                >
                                    Previous
                                </button>

                                <span className="text-sm">
                                    {currentPage} / {totalPages}
                                </span>

                                <button
                                    disabled={currentPage === totalPages}
                                    onClick={() => setPage(currentPage + 1)}
                                    className="rounded-lg border
                                               border-slate-200 bg-white
                                               px-3 py-2 text-sm
                                               disabled:opacity-40"
                                >
                                    Next
                                </button>

                            </div>

                        </div>

                    </>

                )}

            </div>

            {/* Create/Edit modal */}
            {showForm && (
                <ProjectForm
                    project={editingProject}
                    onClose={handleCloseForm}
                    onSuccess={handleSuccess}
                />
            )}

            {/* Details modal */}
            {viewingProject && (
                <ProjectDetails
                    project={viewingProject}
                    onClose={() => setViewingProject(null)}
                />
            )}

            {/* Delete confirmation modal */}
            {deletingProject && (

                <div className="fixed inset-0 z-50 flex
                                items-center justify-center
                                bg-slate-900/50 p-4">

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-title"
                        className="w-full max-w-md rounded-2xl
                                   bg-white p-6 shadow-xl"
                    >

                        <div className="mb-4 inline-flex rounded-full
                                        bg-red-100 p-3 text-red-600">
                            <Trash2 size={25} />
                        </div>

                        <h2 id="delete-title"
                            className="text-xl font-bold">
                            Delete Project?
                        </h2>

                        <p className="mt-3 text-sm text-slate-600">
                            Are you sure you want to delete
                            {" "}<strong>{deletingProject.name}</strong>?
                            This action cannot be undone.
                        </p>

                        <div className="mt-6 flex justify-end gap-3">

                            <button
                                disabled={deleting}
                                onClick={() => setDeletingProject(null)}
                                className="rounded-lg border
                                           border-slate-300 px-4 py-2"
                            >
                                Cancel
                            </button>

                            <button
                                disabled={deleting}
                                onClick={handleDelete}
                                className="rounded-lg bg-red-600
                                           px-4 py-2 text-white
                                           hover:bg-red-700
                                           disabled:opacity-50"
                            >
                                {deleting ? "Deleting..." : "Delete"}
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </DashboardLayout>
    );
};

export default Projects;