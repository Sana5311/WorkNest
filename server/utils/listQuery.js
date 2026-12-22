// Query parameters are allowlisted; never use user-supplied Mongo operators.
export function listQuery(query, fields, statuses) {
    const bad = message => { throw Object.assign(new Error(message), { statusCode: 400 }); };
    const filter = {};
    if (query.search !== undefined) {
        if (typeof query.search !== "string" || query.search.length > 100) bad("Invalid search");
        const literal = query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        if (literal) filter.$or = fields.map(field => ({ [field]: { $regex: literal, $options: "i" } }));
    }
    if (query.status !== undefined && query.status !== "All") {
        if (!statuses.includes(query.status)) bad("Invalid status");
        filter.status = query.status;
    }
    if (query.priority !== undefined && query.priority !== "All") {
        if (!["Low", "Medium", "High"].includes(query.priority)) bad("Invalid priority");
        filter.priority = query.priority;
    }
    const sorts = { newest: { createdAt: -1 }, oldest: { createdAt: 1 }, deadline: { deadline: 1 }, name: { [fields[0]]: 1 }, title: { [fields[0]]: 1 } };
    const key = query.sort ?? "newest";
    if (typeof key !== "string" || !Object.hasOwn(sorts, key)) bad("Invalid sort");
    const paginated = query.page !== undefined || query.limit !== undefined;
    const page = Number(query.page ?? 1);
    const limit = Number(query.limit ?? 12);
    if (!Number.isSafeInteger(page) || page < 1 || page > 100000 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100) bad("Invalid page or limit");
    return { filter, sort: { ...sorts[key], _id: 1 }, paginated, page, limit };
}
