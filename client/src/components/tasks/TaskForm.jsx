import { useState } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";

import { createTask, updateTask } from "../../services/taskService";

const inputClass =
    "w-full rounded-lg border border-slate-300 p-3 text-sm " +
    "outline-none focus:border-indigo-500";

const TaskForm = ({ task, projects, onClose, onSuccess }) => {

    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState({
        title: task?.title || "",
        description: task?.description || "",
        project: task?.project?._id || "",
        assignedTo: task?.assignedTo?._id || "",
        priority: task?.priority || "Medium",
        startDate: task?.startDate?.slice(0, 10) || "",
        deadline: task?.deadline?.slice(0, 10) || ""
    });

    const selectedProject = projects.find(
        project => project._id === form.project
    );

    const members = selectedProject?.teamMembers || [];

    const handleChange = e => {

        const { name, value } = e.target;

        setForm(previous => ({
            ...previous,
            [name]: value,
            ...(name === "project" ? { assignedTo: "" } : {})
        }));
    };

    const handleSubmit = async e => {

        e.preventDefault();

        if (saving) return;

        if (!form.title.trim() || !form.description.trim()) {
            return toast.error("Enter task details");
        }

        if (form.deadline < form.startDate) {
            return toast.error("Invalid task dates");
        }

        try {

            setSaving(true);

            if (task) {

                const { project, ...payload } = form;

                await updateTask(task._id, payload);

            } else {

                await createTask(form);
            }

            toast.success(
                task ? "Task updated" : "Task created"
            );

            onSuccess();

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Unable to save task"
            );

        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center
                        justify-center bg-slate-900/50 p-4">

            <div className="w-full max-w-xl max-h-[90vh]
                            overflow-y-auto rounded-2xl bg-white p-6">

                <div className="mb-5 flex justify-between">

                    <h2 className="text-xl font-bold">
                        {task ? "Edit Task" : "Create New Task"}
                    </h2>

                    <button onClick={onClose} disabled={saving}>
                        <X />
                    </button>

                </div>

                <form onSubmit={handleSubmit} className="space-y-4">

                    <label className="block text-sm">
                        Task Title *
                        <input
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            required
                            maxLength={150}
                            className={inputClass}
                        />
                    </label>

                    <label className="block text-sm">
                        Description *
                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            required
                            maxLength={2000}
                            rows={3}
                            className={inputClass}
                        />
                    </label>

                    <label className="block text-sm">
                        Project *
                        <select
                            name="project"
                            value={form.project}
                            onChange={handleChange}
                            required
                            disabled={Boolean(task)}
                            className={inputClass}
                        >
                            <option value="">Select project</option>

                            {projects.map(project => (
                                <option
                                    key={project._id}
                                    value={project._id}
                                >
                                    {project.name}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="block text-sm">
                        Assign Developer *
                        <select
                            name="assignedTo"
                            value={form.assignedTo}
                            onChange={handleChange}
                            required
                            disabled={
                                !selectedProject ||
                                Boolean(task && task.status !== "To Do")
                            }
                            className={inputClass}
                        >
                            <option value="">Select developer</option>

                            {members.map(member => (
                                <option
                                    key={member._id}
                                    value={member._id}
                                >
                                    {member.name}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="block text-sm">
                        Priority
                        <select
                            name="priority"
                            value={form.priority}
                            onChange={handleChange}
                            className={inputClass}
                        >
                            <option>Low</option>
                            <option>Medium</option>
                            <option>High</option>
                        </select>
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                        <label className="text-sm">
                            Start Date *
                            <input
                                type="date"
                                name="startDate"
                                value={form.startDate}
                                onChange={handleChange}
                                min={selectedProject?.startDate?.slice(0, 10)}
                                max={selectedProject?.deadline?.slice(0, 10)}
                                required
                                className={inputClass}
                            />
                        </label>

                        <label className="text-sm">
                            Deadline *
                            <input
                                type="date"
                                name="deadline"
                                value={form.deadline}
                                onChange={handleChange}
                                min={form.startDate}
                                max={selectedProject?.deadline?.slice(0, 10)}
                                required
                                className={inputClass}
                            />
                        </label>

                    </div>

                    <div className="flex justify-end gap-3 pt-4">

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="border rounded-lg px-4 py-2"
                        >
                            Cancel
                        </button>

                        <button
                            disabled={saving}
                            className="bg-indigo-600 text-white
                                       rounded-lg px-4 py-2
                                       disabled:opacity-50"
                        >
                            {saving ? "Saving..." : "Save Task"}
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
};

export default TaskForm;