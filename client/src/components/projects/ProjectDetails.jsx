import { X, CalendarDays, Users, FolderKanban } from "lucide-react";

const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    });
};

const ProjectDetails = ({ project, onClose }) => {

    const progress = Math.min(
        100,
        Math.max(0, Number(project.progress) || 0)
    );

    return (
        <div className="fixed inset-0 z-50 flex items-center
                        justify-center bg-slate-900/50 p-4">

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="project-details-title"
                className="w-full max-w-2xl max-h-[90vh]
                           overflow-y-auto rounded-2xl
                           bg-white shadow-xl"
            >

                {/* Header */}
                <div className="flex items-center justify-between
                                border-b border-slate-200 p-6">

                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-indigo-50
                                        p-3 text-indigo-600">
                            <FolderKanban size={26} />
                        </div>

                        <div>
                            <h2 id="project-details-title"
                                className="text-xl font-bold">
                                {project.name}
                            </h2>

                            <p className="text-sm text-slate-500">
                                Project Details
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={onClose}
                        aria-label="Close project details"
                        className="rounded-lg p-2 hover:bg-slate-100"
                    >
                        <X size={22} />
                    </button>

                </div>

                <div className="space-y-6 p-6">

                    {/* Description */}
                    <div>
                        <h3 className="mb-2 font-semibold">
                            Description
                        </h3>

                        <p className="whitespace-pre-wrap
                                      break-words text-sm text-slate-600">
                            {project.description}
                        </p>
                    </div>

                    {/* Status and Priority */}
                    <div className="grid grid-cols-2 gap-4">

                        <div className="rounded-lg bg-slate-50 p-4">
                            <p className="text-sm text-slate-500">
                                Status
                            </p>
                            <p className="mt-1 font-semibold text-indigo-600">
                                {project.status}
                            </p>
                        </div>

                        <div className="rounded-lg bg-slate-50 p-4">
                            <p className="text-sm text-slate-500">
                                Priority
                            </p>
                            <p className="mt-1 font-semibold">
                                {project.priority}
                            </p>
                        </div>

                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-4">

                        <div>
                            <p className="flex items-center gap-2
                                          text-sm text-slate-500">
                                <CalendarDays size={16} />
                                Start Date
                            </p>
                            <p className="mt-2 font-medium">
                                {formatDate(project.startDate)}
                            </p>
                        </div>

                        <div>
                            <p className="flex items-center gap-2
                                          text-sm text-slate-500">
                                <CalendarDays size={16} />
                                Deadline
                            </p>
                            <p className="mt-2 font-medium">
                                {formatDate(project.deadline)}
                            </p>
                        </div>

                    </div>

                    {/* Progress */}
                    <div>
                        <div className="mb-2 flex justify-between">
                            <h3 className="font-semibold">
                                Project Progress
                            </h3>
                            <span className="font-semibold text-indigo-600">
                                {progress}%
                            </span>
                        </div>

                        <div className="h-3 overflow-hidden
                                        rounded-full bg-slate-100">

                            <div
                                className="h-full rounded-full bg-indigo-600"
                                style={{ width: `${progress}%` }}
                            />

                        </div>
                    </div>

                    {/* Manager */}
                    <div>
                        <h3 className="mb-3 font-semibold">
                            Project Manager
                        </h3>

                        <div className="rounded-lg border
                                        border-slate-200 p-3">

                            <p className="font-medium">
                                {project.manager?.name || "Not assigned"}
                            </p>

                            <p className="text-sm text-slate-500">
                                {project.manager?.email}
                            </p>

                        </div>
                    </div>

                    {/* Team members */}
                    <div>
                        <h3 className="mb-3 flex items-center
                                       gap-2 font-semibold">
                            <Users size={19} />
                            Team Members ({project.teamMembers?.length || 0})
                        </h3>

                        <div className="space-y-2">

                            {project.teamMembers?.length > 0 ? (

                                project.teamMembers.map(member => (

                                    <div
                                        key={member._id}
                                        className="rounded-lg border
                                                   border-slate-200 p-3"
                                    >
                                        <p className="font-medium">
                                            {member.name}
                                        </p>

                                        <p className="text-sm text-slate-500">
                                            {member.email}
                                        </p>
                                    </div>

                                ))

                            ) : (

                                <p className="text-sm text-slate-500">
                                    No team members assigned.
                                </p>

                            )}

                        </div>
                    </div>

                    <p className="text-xs text-slate-500">
                        Created by: {project.createdBy?.name || "Unknown"}
                    </p>

                    <div className="flex justify-end
                                    border-t border-slate-200 pt-4">

                        <button
                            onClick={onClose}
                            className="rounded-lg bg-indigo-600
                                       px-5 py-2.5 text-white
                                       hover:bg-indigo-700"
                        >
                            Close
                        </button>

                    </div>

                </div>

            </div>

        </div>
    );
};

export default ProjectDetails;