import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, FolderKanban, Activity, CheckCircle, Clock, AlertCircle, ListTodo, Users } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationContext";
import api from "../../services/api";
import toast from "react-hot-toast";

const card = "rounded-xl bg-white border border-slate-200 shadow-sm p-5";
const primary = "rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-sm font-medium disabled:opacity-50";
const secondary = "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:opacity-50";
const date = value => value ? new Date(value).toLocaleString() : "—";

function useData(path, revision = 0) {
    const [state, setState] = useState({ data: null, loading: true, error: "" });
    useEffect(() => {
        let live = true;
        setState(s => ({ ...s, loading: true, error: "" }));
        api.get(path).then(res => live && setState({ data: res.data, loading: false, error: "" }))
            .catch(error => live && setState({ data: null, loading: false, error: error.response?.data?.message || "Unable to load data. Check your connection." }));
        return () => { live = false; };
    }, [path, revision]);
    return state;
}
function State({ state, children }) {
    if (state.loading) return <div className={card}>Loading…</div>;
    if (state.error) return <div role="alert" className="bg-red-50 text-red-700 rounded-lg p-4">{state.error}</div>;
    return children;
}
function Meter({ value, color = "bg-indigo-600" }) {
    return <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>;
}
function StatCards({ data }) {
    const stats = [
        ["Total projects", data.projectStats.total, FolderKanban, "bg-indigo-100 text-indigo-700"],
        ["Active projects", data.projectStats.active, Activity, "bg-blue-100 text-blue-700"],
        ["Completed projects", data.projectStats.completed, CheckCircle, "bg-green-100 text-green-700"],
        ["Total tasks", data.taskStats.total, ListTodo, "bg-purple-100 text-purple-700"],
        ["Pending tasks", data.taskStats.pending, Clock, "bg-amber-100 text-amber-700"],
        ["Overdue tasks", data.taskStats.overdue, AlertCircle, "bg-red-100 text-red-700"]
    ];
    return <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">{stats.map(([label, value, Icon, color]) =>
        <div className={card + " flex items-center justify-between gap-3"} key={label}>
            <div><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold tabular-nums">{value}</p></div>
            <div className={`rounded-xl p-3 ${color}`}><Icon size={23} /></div>
        </div>)}</div>;
}
function Charts({ data }) {
    const colors = ["bg-slate-400", "bg-indigo-500", "bg-amber-500", "bg-emerald-500"];
    return <div className="grid xl:grid-cols-2 gap-5">
        <section className={card}>
            <h2 className="font-semibold text-lg mb-4">Task status breakdown</h2>
            <div className="space-y-5">{Object.entries(data.taskStats.statuses).map(([status, count], i) =>
                <div key={status}><div className="flex justify-between text-sm mb-2"><span>{status}</span><span className="font-semibold">{count}</span></div>
                <Meter color={colors[i]} value={data.taskStats.total ? count * 100 / data.taskStats.total : 0} /></div>)}</div>
        </section>
        <section className={card}><h2 className="font-semibold text-lg mb-4">Project completion</h2>
            {data.projects.length === 0 ? <p className="text-slate-500 text-sm">No projects in your workspace yet.</p> :
                <div className="space-y-4 max-h-80 overflow-auto">{data.projects.map(p =>
                    <div key={p._id}><div className="flex items-center justify-between gap-3 mb-2 text-sm"><span className="font-medium break-words min-w-0">{p.name}</span><span className="text-slate-500 shrink-0">{p.progress}%</span></div>
                    <Meter value={p.progress} color={p.status === "Completed" ? "bg-emerald-500" : "bg-indigo-600"} />
                    <p className="mt-1 text-xs text-slate-500">{p.status} · Due {p.deadline?.slice(0,10)}</p></div>)}</div>}
        </section>
    </div>;
}
function Performance({ team, title = "Team performance" }) {
    return <section className={card}><h2 className="font-semibold text-lg mb-3">{title}</h2>
        <div className="overflow-x-auto"><table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="text-slate-500 border-b"><tr>{["Developer", "Assigned", "Completed", "Overdue", "On time", "Completion rate"].map(h => <th className="py-3 pr-4 font-medium" key={h}>{h}</th>)}</tr></thead>
            <tbody>{team.map(person => <tr className="border-b border-slate-100" key={person._id}>
                <td className="py-3 pr-4 font-medium">{person.name}</td>
                <td>{person.assigned}</td><td>{person.completed}</td><td className="text-red-600">{person.overdue}</td><td>{person.onTime}</td>
                <td className="min-w-36"><div className="flex items-center gap-2"><div className="flex-1"><Meter value={person.completionRate} /></div>{person.completionRate}%</div></td>
            </tr>)}</tbody></table></div>
        {team.length === 0 && <p className="text-slate-500 py-4">No developers to display.</p>}
    </section>;
}
export function WorkspaceDashboard() {
    const { user } = useAuth();
    const roles = { admin: "Admin", manager: "Manager", developer: "Developer" };
    const analytics = useData("/workspace/analytics");
    const tasks = useData("/tasks?sort=deadline&limit=20");
    return <DashboardLayout title={roles[user.role] + " Dashboard"}>
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4"><div>
                <h1 className="text-3xl font-bold">Welcome, {user.name}!</h1>
                <p className="text-slate-500 mt-2">Here is what’s happening in your workspace.</p>
            </div><Link className={primary} to={`/${user.role}/${user.role === "developer" ? "performance" : "analytics"}`}>View analytics</Link></div>
            <State state={analytics}>{analytics.data && <><StatCards data={analytics.data} /><Charts data={analytics.data} /></>}</State>
            <section className={card}><div className="flex justify-between items-center mb-3"><h2 className="font-semibold text-lg">{user.role === "manager" ? "Tasks awaiting review & deadlines" : "Recent task deadlines"}</h2><Link to={`/${user.role}/tasks`} className="text-indigo-600 text-sm">All tasks</Link></div>
                <State state={tasks}>{tasks.data && <div className="divide-y divide-slate-100">{tasks.data.tasks.length ? [...tasks.data.tasks].sort((a,b) => (b.status === "Review") - (a.status === "Review")).slice(0, 7).map(task =>
                    <Link key={task._id} to={`/${user.role}/tasks?task=${task._id}`} className="flex justify-between items-center gap-3 py-3 hover:text-indigo-600">
                        <div className="min-w-0"><p className="font-medium truncate">{task.title}</p><p className="text-xs text-slate-500">{task.project?.name} · Due {task.deadline?.slice(0,10)}</p></div><span className="text-xs px-2 py-1 bg-slate-100 rounded shrink-0">{task.status}</span></Link>
                ) : <p className="text-sm text-slate-500 py-4">No tasks yet.</p>}</div>}</State>
            </section>
        </div>
    </DashboardLayout>;
}
export function AnalyticsPage() {
    const { user } = useAuth();
    const state = useData("/workspace/analytics");
    const title = user.role === "developer" ? "My Performance" : "Analytics";
    return <DashboardLayout title={title}><div className="space-y-6">
        <div><h1 className="text-3xl font-bold">{title}</h1><p className="text-slate-500 mt-2">Track progress and delivery across your accessible work.</p></div>
        <State state={state}>{state.data && <><StatCards data={state.data} /><Charts data={state.data} /><Performance team={state.data.team} title={user.role === "developer" ? "My task performance" : "Team performance"} /></>}</State>
    </div></DashboardLayout>;
}
export function TeamPage() {
    const state = useData("/workspace/team");
    const [search, setSearch] = useState("");
    const users = state.data?.users.filter(u => (u.name + " " + u.email + " " + u.role).toLowerCase().includes(search.toLowerCase())) || [];
    return <DashboardLayout title="Team Members"><div className="space-y-5">
        <h1 className="text-3xl font-bold flex gap-3 items-center"><Users /> Team members</h1>
        <input className="px-4 py-3 border border-slate-300 rounded-lg bg-white w-full sm:max-w-md" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, or role" aria-label="Search team" />
        <State state={state}><div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">{users.map(u => <div className={card} key={u._id}>
            <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex shrink-0 items-center justify-center font-bold">{u.name[0]?.toUpperCase()}</div>
            <div className="min-w-0"><p className="font-semibold break-words">{u.name}</p><p className="text-xs text-slate-500 break-all">{u.email}</p></div></div>
            <div className="flex justify-between mt-4 text-sm"><span className="capitalize">{u.role}</span><span className={u.isActive ? "text-green-700" : "text-slate-500"}>{u.isActive ? "Active" : "Inactive"}</span></div></div>)}</div>
        {users.length === 0 && <p className="text-slate-500">No matching members.</p>}</State>
    </div></DashboardLayout>;
}
function Pagination({ page, setPage, total, limit }) {
    return <div className="flex flex-wrap items-center gap-3 justify-between"><span className="text-sm text-slate-500">{total} records · Page {page} of {Math.max(1, Math.ceil(total / limit))}</span><div className="flex gap-2">
        <button className={secondary} disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><button className={secondary} disabled={page * limit >= total} onClick={() => setPage(page + 1)}>Next</button></div></div>;
}
export function NotificationsPage() {
    const { user } = useAuth();
    const { revision, refresh } = useNotifications();
    const [page, setPage] = useState(1);
    const [version, setVersion] = useState(0);
    const [busy, setBusy] = useState(false);
    const state = useData(`/workspace/notifications?page=${page}`, revision + version);
    const mark = async id => {
        setBusy(true);
        try { await api.patch(id ? `/workspace/notifications/${id}/read` : "/workspace/notifications/read-all"); setVersion(v => v + 1); void refresh(); }
        catch { toast.error("Could not mark notifications as read"); } finally { setBusy(false); }
    };
    return <DashboardLayout title="Notifications"><div className="space-y-5">
        <div className="flex flex-wrap gap-3 justify-between items-center"><h1 className="text-3xl font-bold flex items-center gap-2"><Bell /> Notifications</h1><button className={primary} disabled={busy || !state.data?.unread} onClick={() => mark()}>Mark all as read</button></div>
        <State state={state}>{state.data && <><div className={card + " space-y-3"}>{state.data.notifications.length ? state.data.notifications.map(n => <article className={`border rounded-lg p-4 ${n.read ? "border-slate-200" : "bg-indigo-50 border-indigo-100"}`} key={n._id}>
            <div className="flex justify-between gap-3"><div className="min-w-0"><span className="text-xs font-semibold text-indigo-600 capitalize">{n.type}{!n.read && " · New"}</span><p className="mt-1 font-medium break-words">{n.message}</p><p className="text-xs text-slate-500 mt-1">{date(n.createdAt)}</p></div>
            {!n.read && <button className={secondary + " self-start shrink-0"} disabled={busy} onClick={() => mark(n._id)}>Read</button>}</div>
            {n.task && <Link className="mt-2 inline-block text-sm text-indigo-600" to={`/${user.role}/tasks?task=${n.task}`}>View task</Link>}
        </article>) : <p className="text-slate-500 text-center py-8">You’re all caught up.</p>}</div><Pagination page={page} setPage={setPage} total={state.data.total} limit={30} /></>}</State>
    </div></DashboardLayout>;
}
export function ActivityPage() {
    const [page, setPage] = useState(1);
    const state = useData(`/workspace/activity?page=${page}`);
    return <DashboardLayout title="Activity Logs"><div className="space-y-5"><h1 className="text-3xl font-bold">Activity logs</h1><p className="text-slate-500">Project and task changes recorded by the server.</p>
        <State state={state}>{state.data && <><div className={card + " divide-y divide-slate-100"}>{state.data.logs.length ? state.data.logs.map(log => <div key={log._id} className="flex flex-wrap justify-between gap-2 py-4"><div>
            <p className="font-medium break-words">{log.description}</p><p className="text-xs text-slate-500 mt-1">{log.actor?.name || "Former user"} · {log.action}</p></div><p className="text-xs text-slate-500">{date(log.createdAt)}</p></div>) : <p className="py-8 text-center text-slate-500">New actions will appear here.</p>}</div><Pagination page={page} setPage={setPage} total={state.data.total} limit={25} /></>}</State></div></DashboardLayout>;
}
