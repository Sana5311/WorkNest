import TaskAttachments from "./TaskAttachments";
import { useEffect, useState, useCallback } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";

import {
    getTaskById,
    startTask,
    updateTaskProgress,
    submitTask,
    reviewTask,
    addComment,
    getComments,
    getProgressHistory
} from "../../services/taskService";

const TaskDetails = ({ taskId, onClose, onChanged }) => {

    const { user } = useAuth();

    const [task, setTask] = useState(null);
    const [comments, setComments] = useState([]);
    const [history, setHistory] = useState([]);

    const [progress, setProgress] = useState(0);
    const [note, setNote] = useState("");
    const [feedback, setFeedback] = useState("");
    const [message, setMessage] = useState("");

    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const isDeveloper = user?.role === "developer";

    const canManage = ["admin", "manager"].includes(
        user?.role
    );

    const load = useCallback(async () => {

        try {

            setError("");

            const [taskData, commentData, historyData] =
                await Promise.all([
                    getTaskById(taskId),
                    getComments(taskId),
                    getProgressHistory(taskId)
                ]);

            setTask(taskData.task);
            setProgress(taskData.task.progress);
            setComments(commentData.comments);
            setHistory(historyData.updates);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to load task"
            );
        }

    }, [taskId]);

    useEffect(() => {
        load();
    }, [load]);

    const runAction = async action => {

        if (busy) return;

        try {

            setBusy(true);

            const result = await action();

            toast.success(result.message || "Updated successfully");

            await load();

            onChanged();

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Action failed"
            );

        } finally {
            setBusy(false);
        }
    };

    const buttonClass =
        "rounded-lg bg-indigo-600 px-4 py-2 text-white " +
        "text-sm disabled:opacity-50";

    const inputClass =
        "w-full rounded-lg border border-slate-300 p-3 text-sm";

    return (

        <div className="fixed inset-0 z-50 flex items-center
                        justify-center bg-slate-900/50 p-4">

            <div className="w-full max-w-2xl max-h-[90vh]
                            overflow-y-auto rounded-2xl bg-white p-6">

                <div className="flex justify-between mb-5">

                    <h2 className="text-xl font-bold">
                        {task?.title || "Task Details"}
                    </h2>

                    <button onClick={onClose} disabled={busy}>
                        <X />
                    </button>

                </div>

                {error ? (

                    <div>
                        <p className="text-red-600">{error}</p>
                        <button onClick={load}>Retry</button>
                    </div>

                ) : !task ? (

                    <p>Loading task...</p>

                ) : (

                    <div className="space-y-6">

                        <p className="text-slate-600 whitespace-pre-wrap">
                            {task.description}
                        </p>

                        <div className="grid grid-cols-2 gap-3 text-sm">

                            <p>Project: {task.project?.name}</p>
                            <p>Status: {task.status}</p>
                            <p>Priority: {task.priority}</p>
                            <p>Developer: {task.assignedTo?.name}</p>
                            <p>Deadline: {task.deadline?.slice(0, 10)}</p>
                            <p>Progress: {task.progress}%</p>

                        </div>

                        {task.reviewFeedback && (
                            <div className="bg-amber-50 p-3 rounded-lg">
                                <strong>Review Feedback</strong>
                                <p>{task.reviewFeedback}</p>
                            </div>
                        )}

                        {/* Start task */}

                        {isDeveloper && task.status === "To Do" && (

                            <button
                                disabled={busy}
                                className={buttonClass}
                                onClick={() => runAction(
                                    () => startTask(taskId)
                                )}
                            >
                                Start Task
                            </button>

                        )}

                        {/* Update progress */}

                        {isDeveloper &&
                         task.status === "In Progress" && (

                            <div className="space-y-3 border-t pt-4">

                                <h3 className="font-semibold">
                                    Update Progress: {progress}%
                                </h3>

                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={progress}
                                    onChange={e =>
                                        setProgress(Number(e.target.value))
                                    }
                                    className="w-full accent-indigo-600"
                                />

                                <textarea
                                    placeholder="Progress note"
                                    value={note}
                                    maxLength={1000}
                                    onChange={e => setNote(e.target.value)}
                                    className={inputClass}
                                />

                                <div className="flex flex-wrap gap-3">

                                    <button
                                        disabled={busy}
                                        className={buttonClass}
                                        onClick={() => runAction(
                                            async () => {
                                                const result =
                                                    await updateTaskProgress(
                                                        taskId,
                                                        { progress, note }
                                                    );
                                                setNote("");
                                                return result;
                                            }
                                        )}
                                    >
                                        Save Progress
                                    </button>

                                    <button
                                        disabled={
                                            busy || task.progress !== 100
                                        }
                                        className={buttonClass}
                                        onClick={() => runAction(
                                            () => submitTask(taskId)
                                        )}
                                    >
                                        Submit for Review
                                    </button>

                                </div>

                            </div>
                        )}

                        {/* Manager review */}

                        {canManage && task.status === "Review" && (

                            <div className="space-y-3 border-t pt-4">

                                <h3 className="font-semibold">
                                    Review Task
                                </h3>

                                <textarea
                                    placeholder="Enter review feedback"
                                    value={feedback}
                                    maxLength={1000}
                                    onChange={e =>
                                        setFeedback(e.target.value)
                                    }
                                    className={inputClass}
                                />

                                <div className="flex gap-3">

                                    <button
                                        disabled={busy}
                                        onClick={() => runAction(
                                            () => reviewTask(taskId, {
                                                action: "approve",
                                                feedback
                                            })
                                        )}
                                        className="rounded-lg bg-green-600
                                                   text-white px-4 py-2"
                                    >
                                        Approve
                                    </button>

                                    <button
                                        disabled={busy || !feedback.trim()}
                                        onClick={() => runAction(
                                            () => reviewTask(taskId, {
                                                action: "reject",
                                                feedback
                                            })
                                        )}
                                        className="rounded-lg bg-red-600
                                                   text-white px-4 py-2
                                                   disabled:opacity-50"
                                    >
                                        Reject
                                    </button>

                                </div>

                            </div>

                        )}

                        <TaskAttachments taskId={taskId} />

                        {/* Comments */}

                        <div className="border-t pt-4 space-y-3">

                            <h3 className="font-semibold">
                                Comments ({comments.length})
                            </h3>

                            <textarea
                                placeholder="Write a comment..."
                                value={message}
                                maxLength={2000}
                                onChange={e => setMessage(e.target.value)}
                                className={inputClass}
                            />

                            <button
                                disabled={busy || !message.trim()}
                                className={buttonClass}
                                onClick={() => runAction(
                                    async () => {
                                        const result = await addComment(
                                            taskId,
                                            { message }
                                        );
                                        setMessage("");
                                        return result;
                                    }
                                )}
                            >
                                Add Comment
                            </button>

                            {comments.map(comment => (

                                <div
                                    key={comment._id}
                                    className="bg-slate-50 rounded-lg p-3"
                                >
                                    <p className="font-medium text-sm">
                                        {comment.user?.name}
                                    </p>

                                    <p className="text-sm break-words">
                                        {comment.message}
                                    </p>

                                    <p className="text-xs text-slate-400">
                                        {new Date(comment.createdAt)
                                            .toLocaleString()}
                                    </p>
                                </div>

                            ))}

                        </div>

                        {/* Progress history */}

                        <div className="border-t pt-4 space-y-3">

                            <h3 className="font-semibold">
                                Progress History
                            </h3>

                            {history.length === 0 && (
                                <p className="text-sm text-slate-500">
                                    No progress updates yet.
                                </p>
                            )}

                            {history.map(update => (

                                <div
                                    key={update._id}
                                    className="border rounded-lg p-3"
                                >

                                    <p className="text-sm font-medium">
                                        {update.previousProgress}% → {update.newProgress}%
                                    </p>

                                    <p className="text-sm">
                                        {update.note}
                                    </p>

                                    <p className="text-xs text-slate-500">
                                        {update.updatedBy?.name}
                                        {" · "}
                                        {new Date(update.createdAt)
                                            .toLocaleString()}
                                    </p>

                                </div>

                            ))}

                        </div>

                    </div>

                )}

            </div>

        </div>
    );
};

export default TaskDetails;