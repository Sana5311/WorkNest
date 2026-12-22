import { test } from "node:test";
import assert from "node:assert/strict";
import { projectScope, taskScope, isOverdue } from "../utils/scope.js";
import { listQuery } from "../utils/listQuery.js";
import { validateAttachment } from "../utils/validateAttachment.js";

test("role filters restrict manager and developer", () => {
    assert.deepEqual(projectScope({ role: "admin" }), {});
    assert.deepEqual(projectScope({ role: "manager", _id: "m" }), { manager: "m" });
    assert.deepEqual(projectScope({ role: "developer", _id: "d" }), { teamMembers: "d" });
    assert.deepEqual(taskScope({ role: "developer", _id: "d" }, ["p"]), { project: { $in: ["p"] }, assignedTo: "d" });
});
test("deadlines use entire UTC due date and exclude completed work", () => {
    assert.equal(isOverdue({ status: "To Do", deadline: "2026-12-22" }, "2026-12-22T23:59:00Z"), false);
    assert.equal(isOverdue({ status: "To Do", deadline: "2026-12-22" }, "2026-12-23"), true);
    assert.equal(isOverdue({ status: "Completed", deadline: "2026-12-22" }, "2026-12-23"), false);
});
test("search escapes regex and validates pagination and sorting", () => {
    const opts = listQuery({ search: "a.*", page: "2", limit: "5", sort: "name" }, ["name"], ["Completed"]);
    assert.equal(opts.filter.$or[0].name.$regex, "a\\.\\*");
    assert.equal(opts.page, 2);
    assert.equal(opts.limit, 5);
    assert.throws(() => listQuery({ page: "0" }, ["name"], []));
    assert.throws(() => listQuery({ sort: "__proto__" }, ["name"], []));
    assert.throws(() => listQuery({ search: { $ne: "" } }, ["name"], []));
});
test("attachment checks limit, extension, signature and path", () => {
    const text = validateAttachment("notes.txt", Buffer.from("hello"));
    assert.equal(text.mime, "text/plain");
    assert.throws(() => validateAttachment("../notes.txt", Buffer.from("hello")));
    assert.throws(() => validateAttachment("fake.pdf", Buffer.from("hello")));
    assert.throws(() => validateAttachment("shell.html", Buffer.from("<script>")));
    assert.throws(() => validateAttachment("big.txt", Buffer.alloc(5 * 1024 * 1024 + 1)));
    assert.equal(validateAttachment("report.pdf", Buffer.from("%PDF-1.7")).mime, "application/pdf");
});
