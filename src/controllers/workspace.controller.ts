import { NextFunction, Request, Response } from "express";
import { createWorkspace, findWorkspacesForUser, seedPersonalWorkspace } from "../models/workspace.model";
import { createWorkspaceSchema, workspaceListQuerySchema } from "../validators/schemas";

export async function listWorkspaces(request: Request, response: Response, next: NextFunction) {
  try {
    const { userId, email } = workspaceListQuerySchema.parse(request.query);
    const workspaces = await findWorkspacesForUser(userId);
    const results = workspaces.length ? workspaces : [await seedPersonalWorkspace(userId, email)];
    response.json(results.map((workspace) => ({
      ...workspace,
      _id: workspace._id.toHexString(),
    })));
  } catch (error) {
    next(error);
  }
}

export async function postWorkspace(request: Request, response: Response, next: NextFunction) {
  try {
    const input = createWorkspaceSchema.parse(request.body);
    const workspace = await createWorkspace(input.name, input.currency, input.ownerId, input.email);
    response.status(201).json({ ...workspace, _id: workspace._id.toHexString() });
  } catch (error) {
    next(error);
  }
}
