import { useEffect, useState } from "react";
import { X, LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";

import {
    getManagers,
    getDevelopers
} from "../../services/userService";

import {
    createProject,
    updateProject
} from "../../services/projectService";

// Common input styling
const inputClass =
    "w-full rounded-lg border border-slate-300 px-3 py-2.5 " +
    "outline-none focus:border-indigo-500 focus:ring-2 " +
    "focus:ring-indigo-100";

const ProjectForm = ({ project, onClose, onSuccess }) => {

    const { user } = useAuth();

    const isAdmin = user?.role === "admin";
    const isEditing = Boolean(project);

    const [managers, setManagers] = useState([]);
    const [developers, setDevelopers] = useState([]);

    const [loadingUsers, setLoadingUsers] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [saving, setSaving] = useState(false);

    // Initial form values
    const [formData, setFormData] = useState({
        name: project?.name || "",
        description: project?.description || "",
        manager: project?.manager?._id || "",
        teamMembers: project?.teamMembers?.map(
            member => member._id
        ) || [],
        startDate: project?.startDate?.slice(0, 10) ||
            new Date().toLocaleDateString("en-CA"),
        deadline: project?.deadline?.slice(0, 10) || "",
        priority: project?.priority || "Medium",
        status: project?.status || "Not Started"
    });

    // Retrieve available managers and developers
    useEffect(() => {

        const loadUsers = async () => {
            try {
                setLoadingUsers(true);
                setLoadError("");

                const developerData = await getDevelopers();

                setDevelopers(developerData.developers);

                // Only administrators can retrieve managers
                if (isAdmin) {
                    const managerData = await getManagers();
                    setManagers(managerData.managers);
                }

            } catch (error) {
                setLoadError(
                    error.response?.data?.message ||
                    "Failed to load team members"
                );

            } finally {
                setLoadingUsers(false);
            }
        };

        loadUsers();

    }, [isAdmin]);

    // Handle normal input changes
    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // Select or deselect a developer
    const handleTeamChange = (id) => {

        setFormData(previous => ({
            ...previous,

            teamMembers: previous.teamMembers.includes(id)
                ? previous.teamMembers.filter(
                    memberId => memberId !== id
                )
                : [...previous.teamMembers, id]
        }));
    };

    // Submit project form
    const handleSubmit = async (e) => {

        e.preventDefault();

        if (saving || loadingUsers || loadError) return;

        if (!formData.name.trim() ||
            !formData.description.trim()) {

            toast.error("Please fill all required fields");
            return;
        }

        if (isAdmin && !formData.manager) {
            toast.error("Please select a project manager");
            return;
        }

        if (!formData.startDate || !formData.deadline) {
            toast.error("Please select project dates");
            return;
        }

        if (formData.deadline < formData.startDate) {
            toast.error("Deadline cannot be before start date");
            return;
        }

        try {
            setSaving(true);

            // Fields allowed by backend
            const payload = {
                name: formData.name.trim(),
                description: formData.description.trim(),
                teamMembers: formData.teamMembers,
                startDate: formData.startDate,
                deadline: formData.deadline,
                priority: formData.priority
            };

            // Only admin can assign a manager
            if (isAdmin) {
                payload.manager = formData.manager;
            }

            if (isEditing) {

                payload.status = formData.status;

                await updateProject(project._id, payload);

                toast.success("Project updated successfully");

            } else {

                await createProject(payload);

                toast.success("Project created successfully");
            }

            onSuccess();

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Failed to save project"
            );

        } finally {
            setSaving(false);
        }
    };

    return (

        <div className="fixed inset-0 z-50 flex items-center
                        justify-center bg-slate-900/50 p-4">

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="project-form-title"
                className="w-full max-w-2xl max-h-[90vh]
                           overflow-y-auto rounded-2xl
                           bg-white shadow-xl"
            >

                {/* Form header */}

                <div className="flex items-center justify-between
                                border-b border-slate-200 p-6">

                    <div>
                        <h2
                            id="project-form-title"
                            className="text-xl font-bold text-slate-900"
                        >
                            {isEditing
                                ? "Edit Project"
                                : "Create New Project"}
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Enter project details and assign your team.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close project form"
                        className="rounded-lg p-2 text-slate-500
                                   hover:bg-slate-100"
                    >
                        <X size={22} />
                    </button>

                </div>

                {/* Form content */}

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 p-6"
                >

                    {/* Project name */}

                    <div>
                        <label
                            htmlFor="project-name"
                            className="mb-2 block text-sm font-medium"
                        >
                            Project Name *
                        </label>

                        <input
                            id="project-name"
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter project name"
                            maxLength={150}
                            required
                            className={inputClass}
                        />
                    </div>

                    {/* Description */}

                    <div>
                        <label
                            htmlFor="project-description"
                            className="mb-2 block text-sm font-medium"
                        >
                            Description *
                        </label>

                        <textarea
                            id="project-description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Describe the project..."
                            rows={4}
                            maxLength={2000}
                            required
                            className={inputClass}
                        />
                    </div>

                    {/* Manager selection - Admin only */}

                    {isAdmin && (
                        <div>
                            <label
                                htmlFor="project-manager"
                                className="mb-2 block text-sm font-medium"
                            >
                                Project Manager *
                            </label>

                            <select
                                id="project-manager"
                                name="manager"
                                value={formData.manager}
                                onChange={handleChange}
                                required
                                disabled={loadingUsers}
                                className={inputClass}
                            >
                                <option value="">
                                    Select project manager
                                </option>

                                {managers.map(manager => (
                                    <option
                                        key={manager._id}
                                        value={manager._id}
                                    >
                                        {manager.name} ({manager.email})
                                    </option>
                                ))}

                            </select>
                        </div>
                    )}

                    {/* Developer selection */}

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Team Members
                        </label>

                        <div className="max-h-48 space-y-3
                                        overflow-y-auto rounded-lg
                                        border border-slate-300 p-3">

                            {loadingUsers ? (

                                <p className="text-sm text-slate-500">
                                    Loading developers...
                                </p>

                            ) : developers.length === 0 ? (

                                <p className="text-sm text-slate-500">
                                    No active developers available.
                                </p>

                            ) : (

                                developers.map(developer => (

                                    <label
                                        key={developer._id}
                                        className="flex cursor-pointer
                                                   items-center gap-3"
                                    >

                                        <input
                                            type="checkbox"
                                            checked={formData.teamMembers
                                                .includes(developer._id)}
                                            onChange={() =>
                                                handleTeamChange(developer._id)
                                            }
                                            className="h-4 w-4 accent-indigo-600"
                                        />

                                        <div>
                                            <p className="text-sm font-medium">
                                                {developer.name}
                                            </p>

                                            <p className="text-xs text-slate-500">
                                                {developer.email}
                                            </p>
                                        </div>

                                    </label>

                                ))
                            )}

                        </div>

                        <p className="mt-2 text-xs text-slate-500">
                            {formData.teamMembers.length} members selected
                        </p>
                    </div>

                    {/* Project dates */}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                        <div>
                            <label
                                htmlFor="project-start"
                                className="mb-2 block text-sm font-medium"
                            >
                                Start Date *
                            </label>

                            <input
                                id="project-start"
                                type="date"
                                name="startDate"
                                value={formData.startDate}
                                onChange={handleChange}
                                required
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="project-deadline"
                                className="mb-2 block text-sm font-medium"
                            >
                                Deadline *
                            </label>

                            <input
                                id="project-deadline"
                                type="date"
                                name="deadline"
                                value={formData.deadline}
                                min={formData.startDate}
                                onChange={handleChange}
                                required
                                className={inputClass}
                            />
                        </div>

                    </div>

                    {/* Priority */}

                    <div>
                        <label
                            htmlFor="project-priority"
                            className="mb-2 block text-sm font-medium"
                        >
                            Priority
                        </label>

                        <select
                            id="project-priority"
                            name="priority"
                            value={formData.priority}
                            onChange={handleChange}
                            className={inputClass}
                        >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                        </select>
                    </div>

                    {/* Status - Edit mode only */}

                    {isEditing && (
                        <div>
                            <label
                                htmlFor="project-status"
                                className="mb-2 block text-sm font-medium"
                            >
                                Status
                            </label>

                            <select
                                id="project-status"
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className={inputClass}
                            >
                                <option value="Not Started">
                                    Not Started
                                </option>

                                <option value="In Progress">
                                    In Progress
                                </option>

                                <option value="On Hold">
                                    On Hold
                                </option>

                                <option value="Completed">
                                    Completed
                                </option>
                            </select>
                        </div>
                    )}

                    {/* Loading error */}

                    {loadError && (
                        <p className="rounded-lg bg-red-50
                                      p-3 text-sm text-red-600">
                            {loadError}. Close and reopen the form to retry.
                        </p>
                    )}

                    {/* Form buttons */}

                    <div className="flex justify-end gap-3
                                    border-t border-slate-200 pt-5">

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="rounded-lg border border-slate-300
                                       px-5 py-2.5 text-sm font-medium
                                       hover:bg-slate-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={
                                saving ||
                                loadingUsers ||
                                Boolean(loadError)
                            }
                            className="flex items-center gap-2 rounded-lg
                                       bg-indigo-600 px-5 py-2.5 text-sm
                                       font-medium text-white
                                       hover:bg-indigo-700
                                       disabled:opacity-50"
                        >

                            {saving && (
                                <LoaderCircle
                                    size={17}
                                    className="animate-spin"
                                />
                            )}

                            {saving
                                ? "Saving..."
                                : isEditing
                                    ? "Save Changes"
                                    : "Create Project"}

                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
};

export default ProjectForm;