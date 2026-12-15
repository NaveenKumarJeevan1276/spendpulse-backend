import { NextFunction, Request, Response } from "express";
import { getAnalytics } from "../models/transaction.model";
import { analyticsQuerySchema } from "../validators/schemas";

export async function getWorkspaceAnalytics(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const { workspaceId, month } = analyticsQuerySchema.parse(request.query);
    response.json(await getAnalytics(workspaceId, month));
  } catch (error) {
    next(error);
  }
}
