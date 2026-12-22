// Every resource query must be scoped before optional search filters.
export function projectScope(user) {
    if (user.role === "admin") return {};
    if (user.role === "manager") return { manager: user._id };
    if (user.role === "developer") return { teamMembers: user._id };
    return { _id: null };
}
export function taskScope(user, projectIds) {
    return {
        project: { $in: projectIds },
        ...(user.role === "developer" ? { assignedTo: user._id } : {})
    };
}
export const dateKey = value => new Date(value).toISOString().slice(0, 10);
export const isOverdue = (item, now = new Date()) =>
    item.status !== "Completed" && !!item.deadline && dateKey(item.deadline) < dateKey(now);
