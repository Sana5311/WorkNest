import {
    FolderKanban,
    CalendarDays,
    Pencil,
    Trash2,
    ArrowRight,
    Users
} from "lucide-react";

// Status colors
const statusColors = {
    "Not Started": "bg-slate-100 text-slate-600",
    "In Progress": "bg-blue-100 text-blue-700",
    "On Hold": "bg-amber-100 text-amber-700",
    "Completed": "bg-green-100 text-green-700"
};

// Priority colors
const priorityColors = {
    Low: "bg-green-50 text-green-700",
    Medium: "bg-amber-50 text-amber-700",
    High: "bg-red-50 text-red-700"
};

// Avatar background colors
const avatarColors = [
    "bg-indigo-100 text-indigo-700",
    "bg-blue-100 text-blue-700",
    "bg-purple-100 text-purple-700",
    "bg-emerald-100 text-emerald-700",
    "bg-pink-100 text-pink-700"
];

// Generate initials from a user's name
const getInitials = (name) => {
    return (name || "Unknown")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word.charAt(0))
        .join("")
        .toUpperCase();
};

// Format date
const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    });
};

const ProjectCard = ({
    project,
    canEdit = false,
    canDelete = false,
    onEdit,
    onDelete,
    onView
}) => {

    const members = project.teamMembers || [];

    const progress = Math.min(
        100,
        Math.max(0, Number(project.progress) || 0)
    );

    // Check whether the project deadline has passed
    const today = new Date().toISOString().slice(0, 10);

    const isOverdue =
        project.status !== "Completed" &&
        project.deadline &&
        project.deadline.slice(0, 10) < today;

    return (

        <div className="flex h-full flex-col rounded-xl
                        border border-slate-200 bg-white p-5
                        shadow-sm transition-shadow
                        hover:shadow-md">

            {/* Card header */}

            <div className="mb-4 flex items-center
                            justify-between">

                <div className="rounded-xl bg-indigo-50
                                p-3 text-indigo-600">

                    <FolderKanban size={25} />

                </div>

                {/* Role-based action buttons */}

                <div className="flex items-center gap-1">

                    {canEdit && (
                        <button
                            type="button"
                            onClick={() => onEdit(project)}
                            title="Edit project"
                            aria-label="Edit project"
                            className="rounded-lg p-2
                                       text-slate-500
                                       hover:bg-indigo-50
                                       hover:text-indigo-600"
                        >
                            <Pencil size={18} />
                        </button>
                    )}

                    {canDelete && (
                        <button
                            type="button"
                            onClick={() => onDelete(project)}
                            title="Delete project"
                            aria-label="Delete project"
                            className="rounded-lg p-2
                                       text-slate-500
                                       hover:bg-red-50
                                       hover:text-red-600"
                        >
                            <Trash2 size={18} />
                        </button>
                    )}

                </div>

            </div>

            {/* Project name and description */}

            <h3 className="break-words text-lg
                           font-semibold text-slate-900">

                {project.name}

            </h3>

            <p className="mt-2 line-clamp-2 break-words
                          text-sm leading-relaxed text-slate-500">

                {project.description}

            </p>

            {/* Status and priority */}

            <div className="mt-4 flex flex-wrap gap-2">

                <span className={`rounded-full px-3 py-1
                    text-xs font-medium
                    ${statusColors[project.status] ||
                    statusColors["Not Started"]}`}>

                    {project.status}

                </span>

                <span className={`rounded-full px-3 py-1
                    text-xs font-medium
                    ${priorityColors[project.priority] ||
                    priorityColors.Medium}`}>

                    {project.priority} Priority

                </span>

                {isOverdue && (
                    <span className="rounded-full bg-red-100
                                     px-3 py-1 text-xs
                                     font-medium text-red-700">
                        Overdue
                    </span>
                )}

            </div>

            <div className="my-5 border-t border-slate-100" />

            {/* Project manager */}

            <div>

                <p className="mb-2 text-xs font-medium
                              text-slate-500">

                    Project Manager

                </p>

                <div className="flex items-center gap-2">

                    <div className="flex h-9 w-9 shrink-0
                                    items-center justify-center
                                    rounded-full bg-indigo-100
                                    text-xs font-semibold
                                    text-indigo-700">

                        {getInitials(project.manager?.name)}

                    </div>

                    <span className="text-sm font-medium
                                     text-slate-700">

                        {project.manager?.name || "Not assigned"}

                    </span>

                </div>

            </div>

            {/* Team members */}

            <div className="mt-4">

                <p className="mb-2 text-xs font-medium
                              text-slate-500">

                    Team Members

                </p>

                {members.length > 0 ? (

                    <div className="flex items-center gap-3">

                        <div className="flex -space-x-2">

                            {members.slice(0, 4).map(
                                (member, index) => (

                                    <div
                                        key={member._id}
                                        title={member.name}
                                        className={`flex h-9 w-9
                                            items-center justify-center
                                            rounded-full border-2
                                            border-white text-xs
                                            font-semibold
                                            ${avatarColors[
                                                index % avatarColors.length
                                            ]}`}
                                    >

                                        {getInitials(member.name)}

                                    </div>

                                )
                            )}

                            {members.length > 4 && (

                                <div className="flex h-9 w-9
                                                items-center
                                                justify-center
                                                rounded-full
                                                border-2 border-white
                                                bg-slate-200
                                                text-xs font-medium">

                                    +{members.length - 4}

                                </div>

                            )}

                        </div>

                        <span className="text-xs text-slate-500">

                            {members.length} members

                        </span>

                    </div>

                ) : (

                    <div className="flex items-center gap-2
                                    text-sm text-slate-400">

                        <Users size={18} />

                        No members assigned

                    </div>

                )}

            </div>

            {/* Project progress */}

            <div className="mt-5">

                <div className="mb-2 flex items-center
                                justify-between">

                    <span className="text-xs font-medium
                                     text-slate-500">

                        Project Progress

                    </span>

                    <span className="text-sm font-semibold
                                     text-slate-700">

                        {progress}%

                    </span>

                </div>

                <div
                    role="progressbar"
                    aria-label="Project progress"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-2 overflow-hidden
                               rounded-full bg-slate-100"
                >

                    <div
                        className={`h-full rounded-full
                            transition-all
                            ${progress === 100
                                ? "bg-green-500"
                                : "bg-indigo-600"}`}
                        style={{ width: `${progress}%` }}
                    />

                </div>

            </div>

            {/* Card footer */}

            <div className="mt-auto pt-5">

                <div className="flex flex-wrap items-center
                                justify-between gap-3
                                border-t border-slate-100 pt-4">

                    <div className={`flex items-center gap-2
                        text-xs
                        ${isOverdue
                            ? "text-red-600"
                            : "text-slate-500"}`}>

                        <CalendarDays size={16} />

                        {formatDate(project.deadline)}

                    </div>

                    <button
                        type="button"
                        onClick={() => onView(project)}
                        className="flex items-center gap-1
                                   text-sm font-medium
                                   text-indigo-600
                                   hover:text-indigo-800"
                    >

                        View Details

                        <ArrowRight size={15} />

                    </button>

                </div>

            </div>

        </div>

    );
};

export default ProjectCard;