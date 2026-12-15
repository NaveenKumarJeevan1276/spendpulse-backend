"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireWorkspaceAdmin = requireWorkspaceAdmin;
const types_1 = require("../types");
const workspace_model_1 = require("../models/workspace.model");
async function requireWorkspaceAdmin(request, _response, next) {
    try {
        const workspaceId = String(request.body?.workspaceId ?? request.query.workspaceId ?? "");
        const userId = String(request.body?.userId ?? request.query.userId ?? "");
        if (!workspaceId || !userId) {
            throw new types_1.HttpError(400, "workspaceId and userId are required for write operations");
        }
        const member = await (0, workspace_model_1.getWorkspaceMember)(workspaceId, userId);
        if (!member)
            throw new types_1.HttpError(403, "User is not a member of this workspace");
        if (member.role !== "admin")
            throw new types_1.HttpError(403, "Admin role is required");
        next();
    }
    catch (error) {
        next(error);
    }
}
