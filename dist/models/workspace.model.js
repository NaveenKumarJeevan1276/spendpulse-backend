"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findWorkspacesForUser = findWorkspacesForUser;
exports.createWorkspace = createWorkspace;
exports.seedPersonalWorkspace = seedPersonalWorkspace;
exports.getWorkspaceMember = getWorkspaceMember;
const mongodb_1 = require("mongodb");
const db_1 = require("../config/db");
const types_1 = require("../types");
async function collection() {
    return (await (0, db_1.getDb)()).collection("workspaces");
}
async function findWorkspacesForUser(userId) {
    return (await collection()).find({ "members.userId": userId }).sort({ createdAt: 1 }).toArray();
}
async function createWorkspace(name, currency, ownerId, email) {
    const workspace = {
        _id: new mongodb_1.ObjectId(),
        name,
        currency,
        ownerId,
        members: [{ userId: ownerId, email, role: "admin" }],
        createdAt: new Date(),
    };
    await (await collection()).insertOne(workspace);
    return workspace;
}
async function seedPersonalWorkspace(userId, email) {
    const existing = await (await collection()).findOne({ "members.userId": userId });
    if (existing)
        return existing;
    const workspace = {
        _id: new mongodb_1.ObjectId(),
        name: "Personal",
        currency: "INR",
        ownerId: userId,
        members: [{ userId, email, role: "admin" }],
        createdAt: new Date(),
    };
    try {
        await (await collection()).insertOne(workspace);
        return workspace;
    }
    catch (error) {
        const createdByConcurrentRequest = await (await collection()).findOne({
            "members.userId": userId,
        });
        if (createdByConcurrentRequest)
            return createdByConcurrentRequest;
        throw error;
    }
}
async function getWorkspaceMember(workspaceId, userId) {
    if (!mongodb_1.ObjectId.isValid(workspaceId))
        throw new types_1.HttpError(400, "Invalid workspaceId");
    const workspace = await (await collection()).findOne({ _id: new mongodb_1.ObjectId(workspaceId), "members.userId": userId }, { projection: { members: 1 } });
    return workspace?.members.find((member) => member.userId === userId) ?? null;
}
