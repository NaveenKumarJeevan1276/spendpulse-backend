import { NextFunction, Request, Response } from "express";
import { HttpError } from "../types";
import { getWorkspaceMember } from "../models/workspace.model";

export async function requireWorkspaceAdmin(
  request: Request,
  _response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const workspaceId = String(request.body?.workspaceId ?? request.query.workspaceId ?? "");
    const userId = String(request.body?.userId ?? request.query.userId ?? "");
    if (!workspaceId || !userId) {
      throw new HttpError(400, "workspaceId and userId are required for write operations");
    }

    const member = await getWorkspaceMember(workspaceId, userId);
    if (!member) throw new HttpError(403, "User is not a member of this workspace");
    if (member.role !== "admin") throw new HttpError(403, "Admin role is required");
    next();
  } catch (error) {
    next(error);
  }
}
