"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listWorkspaces = listWorkspaces;
exports.postWorkspace = postWorkspace;
const workspace_model_1 = require("../models/workspace.model");
const schemas_1 = require("../validators/schemas");
async function listWorkspaces(request, response, next) {
    try {
        const { userId, email } = schemas_1.workspaceListQuerySchema.parse(request.query);
        const workspaces = await (0, workspace_model_1.findWorkspacesForUser)(userId);
        const results = workspaces.length ? workspaces : [await (0, workspace_model_1.seedPersonalWorkspace)(userId, email)];
        response.json(results.map((workspace) => ({
            ...workspace,
            _id: workspace._id.toHexString(),
        })));
    }
    catch (error) {
        next(error);
    }
}
async function postWorkspace(request, response, next) {
    try {
        const input = schemas_1.createWorkspaceSchema.parse(request.body);
        const workspace = await (0, workspace_model_1.createWorkspace)(input.name, input.currency, input.ownerId, input.email);
        response.status(201).json({ ...workspace, _id: workspace._id.toHexString() });
    }
    catch (error) {
        next(error);
    }
}
