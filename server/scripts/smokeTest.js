// Run only against a disposable local database and locally running API.
// Seed demo accounts first. KEEP_TEST_DATA=1 preserves the test project for screenshots.
import "dotenv/config";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { io } = createRequire(new URL("../../client/package.json", import.meta.url))("socket.io-client");
const base = process.env.SMOKE_URL || "http://localhost:5000";
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(base) || process.env.ALLOW_SMOKE_TEST !== "1") {
    throw new Error("Set ALLOW_SMOKE_TEST=1 and use a disposable local database.");
}
const tokens = {};
async function call(method, path, role, body, expected = 200, headers = {}) {
    const res = await fetch(base + "/api" + path, {
        method, headers: { ...(role ? { Authorization: "Bearer " + tokens[role] } : {}),
            ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
        body: body === undefined ? undefined : Buffer.isBuffer(body) ? body : JSON.stringify(body)
    });
    const data = res.headers.get("content-type")?.includes("json") ? await res.json() : Buffer.from(await res.arrayBuffer());
    assert.equal(res.status, expected, `${method} ${path}: ${JSON.stringify(data)}`);
    return data;
}
const login = async role => {
    const data = await call("POST", "/auth/login", null, {
        email: `${role}@projectflow.demo`, password: process.env[`DEMO_${role.toUpperCase()}_PASSWORD`]
    });
    assert.equal(data.user.role, role); tokens[role] = data.token; return data.user;
};
const admin = await login("admin");
const manager = await login("manager");
const dev = await login("developer");
await call("GET", "/projects", null, undefined, 401);
await call("GET", "/users", "developer", undefined, 403);
const socket = io(base, { auth: { token: tokens.developer }, timeout: 5000, reconnection: false });
let taskId, projectId;
try {
    await new Promise((resolve, reject) => { socket.once("connect", resolve); socket.once("connect_error", reject); });
    const today = new Date().toISOString().slice(0,10);
    const due = new Date(Date.now() + 7*86400000).toISOString().slice(0,10);
    const payload = { name: "Customer Portal – Website Launch", description: "Build a responsive customer portal and deliver the first release.", manager: manager._id, teamMembers: [dev._id], startDate: today, deadline: due, priority: "High" };
    await call("POST", "/projects", "developer", payload, 403);
    const p = await call("POST", "/projects", "admin", payload, 201); projectId = p.project._id;
    await call("PUT", `/projects/${projectId}`, "manager", { status: "In Progress" });
    const notification = new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("No real-time assignment event")), 5000);
        socket.once("notification:new", value => { clearTimeout(timer); resolve(value); });
    });
    const t = await call("POST", "/tasks", "manager", {
        title: "Implement secure customer login", description: "Build the login screen and validate the session.", project: projectId, assignedTo: dev._id, priority: "High", startDate: today, deadline: due
    }, 201); taskId = t.task._id;
    assert.equal((await notification).type, "assignment");
    assert.equal((await call("GET", "/tasks?search=secure&limit=1&page=1", "developer")).count, 1);
    await call("PATCH", `/tasks/${taskId}/review`, "developer", { action: "approve" }, 403);
    await call("PATCH", `/tasks/${taskId}/start`, "developer", {});
    await call("PATCH", `/tasks/${taskId}/progress`, "developer", { progress: 101 }, 400);
    await call("PATCH", `/tasks/${taskId}/progress`, "developer", { progress: 100, note: "Login flow implemented and checked." });
    await call("POST", `/tasks/${taskId}/comments`, "developer", { message: "Ready for the manager to review." }, 201);
    await call("POST", `/tasks/${taskId}/attachments`, "developer", Buffer.from("bad"), 400, { "Content-Type": "application/octet-stream", "X-File-Name": "bad.exe" });
    const file = await call("POST", `/tasks/${taskId}/attachments`, "developer", Buffer.from("Login test notes: passed."), 201, { "Content-Type": "application/octet-stream", "X-File-Name": "test-notes.txt" });
    const data = await call("GET", `/tasks/${taskId}/attachments/${file.attachment._id}`, "manager");
    assert.equal(data.toString(), "Login test notes: passed.");
    await call("PATCH", `/tasks/${taskId}/submit`, "developer", {});
    await call("PATCH", `/tasks/${taskId}/review`, "manager", { action: "reject", feedback: "Please check the mobile layout." });
    await call("PATCH", `/tasks/${taskId}/progress`, "developer", { progress: 100, note: "Mobile layout corrected." });
    await call("PATCH", `/tasks/${taskId}/submit`, "developer", {});
    await call("PATCH", `/tasks/${taskId}/review`, "manager", { action: "approve" });
    const project = await call("GET", `/projects/${projectId}`, "admin");
    assert.equal(project.project.progress, 100);
    const analytics = await call("GET", "/workspace/analytics", "admin");
    assert.ok(analytics.taskStats.statuses.Completed >= 1);
    const notes = await call("GET", "/workspace/notifications", "developer");
    assert.ok(notes.notifications.some(n => n.type === "approval"));
    await call("PATCH", "/workspace/notifications/read-all", "developer", {});
    const logs = await call("GET", "/workspace/activity", "admin");
    assert.ok(logs.logs.some(log => log.action === "task.approve"));
    // New public registrations are developers and cannot see other people's work.
    const outsider = await call("POST", "/auth/register", null, { name: "Test outsider", email: `outsider-${Date.now()}@example.test`, password: "Local-test-123!", role: "admin" }, 201);
    tokens.outsider = outsider.token;
    assert.equal(outsider.user.role, "developer");
    await call("GET", `/tasks/${taskId}`, "outsider", undefined, 404);
    await call("GET", `/tasks/${taskId}/attachments/${file.attachment._id}`, "outsider", undefined, 404);
    const isolated = await call("GET", "/workspace/analytics", "outsider");
    assert.equal(isolated.taskStats.total, 0);
    console.log("PASS: login for 3 roles, protected routes, project/task workflow, real-time notifications, pagination, upload/download/validation, review, analytics, audit log, cross-user isolation");
    if (process.env.KEEP_TEST_DATA === "1") {
        // A second task makes the demo charts useful and illustrates pending work.
        await call("POST", "/tasks", "manager", { title: "Design mobile dashboard", description: "Create a responsive dashboard layout and usability checks.", project: projectId, assignedTo: dev._id, priority: "Medium", startDate: today, deadline: due }, 201);
        console.log(`Demo project: ${projectId}; completed task: ${taskId}; admin: ${admin._id}`);
    }
} finally {
    socket.disconnect();
    if (process.env.KEEP_TEST_DATA !== "1") {
        if (taskId) await call("DELETE", `/tasks/${taskId}`, "admin");
        if (projectId) await call("DELETE", `/projects/${projectId}`, "admin");
    }
}
