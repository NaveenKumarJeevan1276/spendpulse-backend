"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getBudgets = getBudgets;
exports.putBudget = putBudget;
const budget_model_1 = require("../models/budget.model");
const schemas_1 = require("../validators/schemas");
async function getBudgets(request, response, next) {
    try {
        const { workspaceId, month } = schemas_1.budgetListQuerySchema.parse(request.query);
        response.json(await (0, budget_model_1.listBudgetSummaries)(workspaceId, month));
    }
    catch (error) {
        next(error);
    }
}
async function putBudget(request, response, next) {
    try {
        const input = schemas_1.upsertBudgetSchema.parse(request.body);
        await (0, budget_model_1.upsertBudget)(input.workspaceId, input.month, input.category, input.limit);
        response.status(200).json({
            workspaceId: input.workspaceId,
            month: input.month,
            category: input.category,
            limit: input.limit,
        });
    }
    catch (error) {
        next(error);
    }
}
