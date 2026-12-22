import {
    ListTodo,
    CalendarDays,
    User,
    Pencil,
    Trash2
} from "lucide-react";

const statusColors = {
    "To Do": "bg-slate-100 text-slate-600",
    "In Progress": "bg-blue-100 text-blue-700",
    "Review": "bg-amber-100 text-amber-700",
    "Completed": "bg-green-100 text-green-700"
};

const TaskCard = ({
    task,
    canManage,
    onView,
    onEdit,
    onDelete
}) => {

    const progress = Math.min(
        100,
        Math.max(0, Number(task.progress) || 0)
    );

    return (

        <div className="rounded-xl border border-slate-200
                        bg-white p-5 shadow-sm">

            <div className="flex justify-between items-center">

                <div className="rounded-lg bg-indigo-50
                                p-3 text-indigo-600">
                    <ListTodo size={24} />
                </div>

                {canManage && (

                    <div className="flex gap-3">

                        {!["Review", "Completed"].includes(task.status) && (
                            <button
                                onClick={() => onEdit(task)}
                                aria-label="Edit task"
                            >
                                <Pencil size={18} />
                            </button>
                        )}

                        <button
                            onClick={() => onDelete(task)}
                            aria-label="Delete task"
                            className="text-red-600"
                        >
                            <Trash2 size={18} />
                        </button>

                    </div>
                )}

            </div>

            <h3 className="mt-4 font-semibold text-lg">
                {task.title}
            </h3>

            <p className="text-sm text-slate-500">
                {task.project?.name}
            </p>

            <p className="mt-3 text-sm text-slate-600 line-clamp-2">
                {task.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">

                <span className={`rounded-full px-3 py-1
                    text-xs ${statusColors[task.status]}`}>
                    {task.status}
                </span>

                <span className="rounded-full bg-slate-100
                                 px-3 py-1 text-xs">
                    {task.priority} Priority
                </span>

            </div>

            <div className="mt-5 flex justify-between text-sm">
                <span>Progress</span>
                <strong>{progress}%</strong>
            </div>

            <div className="mt-2 h-2 rounded-full bg-slate-100">

                <div
                    className="h-full rounded-full bg-indigo-600"
                    style={{ width: `${progress}%` }}
                />

            </div>

            <div className="mt-4 space-y-2 text-sm text-slate-500">

                <p className="flex items-center gap-2">
                    <User size={16} />
                    {task.assignedTo?.name || "Unassigned"}
                </p>

                <p className="flex items-center gap-2">
                    <CalendarDays size={16} />
                    {task.deadline?.slice(0, 10)}
                </p>

            </div>

            <button
                onClick={() => onView(task)}
                className="mt-5 w-full rounded-lg border
                           border-indigo-200 py-2
                           text-indigo-600 hover:bg-indigo-50"
            >
                View Task
            </button>

        </div>
    );
};

export default TaskCard;