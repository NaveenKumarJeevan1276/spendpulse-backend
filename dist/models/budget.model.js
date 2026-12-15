"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listBudgetSummaries = listBudgetSummaries;
exports.upsertBudget = upsertBudget;
const mongodb_1 = require("mongodb");
const db_1 = require("../config/db");
const types_1 = require("../types");
const transaction_model_1 = require("./transaction.model");
async function collection() {
    return (await (0, db_1.getDb)()).collection("budgets");
}
function parseWorkspaceId(value) {
    if (!mongodb_1.ObjectId.isValid(value) || !/^[a-f\d]{24}$/i.test(value)) {
        throw new types_1.HttpError(400, "Invalid workspaceId");
    }
    return new mongodb_1.ObjectId(value);
}
async function listBudgetSummaries(workspaceId, month) {
    const id = parseWorkspaceId(workspaceId);
    const [budgets, expenses] = await Promise.all([
        (await collection()).find({ workspaceId: id, month }).toArray(),
        (0, transaction_model_1.getMonthlyExpenseByCategory)(workspaceId, month),
    ]);
    const spentByCategory = new Map(expenses.map((expense) => [expense._id, expense.spent]));
    const categories = new Map();
    for (const budget of budgets) {
        categories.set(budget.category, {
            limit: budget.limit,
            spent: spentByCategory.get(budget.category) ?? 0,
        });
    }
    for (const expense of expenses) {
        if (!categories.has(expense._id)) {
            categories.set(expense._id, { limit: 0, spent: expense.spent });
        }
    }
    return [...categories.entries()]
        .map(([category, values]) => {
        const percentage = values.limit > 0 ? (values.spent / values.limit) * 100 : 0;
        const status = values.limit <= 0
            ? "healthy"
            : percentage >= 100
                ? "exceeded"
                : percentage >= 80
                    ? "warning"
                    : "healthy";
        return {
            category,
            limit: values.limit,
            spent: values.spent,
            percentage,
            status,
        };
    })
        .sort((left, right) => left.category.localeCompare(right.category));
}
async function upsertBudget(workspaceId, month, category, limit) {
    await (await collection()).updateOne({ workspaceId: parseWorkspaceId(workspaceId), month, category }, { $set: { limit }, $setOnInsert: { _id: new mongodb_1.ObjectId(), workspaceId: parseWorkspaceId(workspaceId), month, category } }, { upsert: true });
}
