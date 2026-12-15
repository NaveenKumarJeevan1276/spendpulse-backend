import { NextFunction, Request, Response } from "express";
import { listBudgetSummaries, upsertBudget } from "../models/budget.model";
import { budgetListQuerySchema, upsertBudgetSchema } from "../validators/schemas";

export async function getBudgets(request: Request, response: Response, next: NextFunction) {
  try {
    const { workspaceId, month } = budgetListQuerySchema.parse(request.query);
    response.json(await listBudgetSummaries(workspaceId, month));
  } catch (error) {
    next(error);
  }
}

export async function putBudget(request: Request, response: Response, next: NextFunction) {
  try {
    const input = upsertBudgetSchema.parse(request.body);
    await upsertBudget(input.workspaceId, input.month, input.category, input.limit);
    response.status(200).json({
      workspaceId: input.workspaceId,
      month: input.month,
      category: input.category,
      limit: input.limit,
    });
  } catch (error) {
    next(error);
  }
}
