import { Collection, ObjectId } from "mongodb";
import { getDb } from "../config/db";
import { BudgetDocument, BudgetStatus, BudgetSummary, HttpError } from "../types";
import { getMonthlyExpenseByCategory } from "./transaction.model";

async function collection(): Promise<Collection<BudgetDocument>> {
  return (await getDb()).collection<BudgetDocument>("budgets");
}

function parseWorkspaceId(value: string): ObjectId {
  if (!ObjectId.isValid(value) || !/^[a-f\d]{24}$/i.test(value)) {
    throw new HttpError(400, "Invalid workspaceId");
  }
  return new ObjectId(value);
}

export async function listBudgetSummaries(
  workspaceId: string,
  month: string,
): Promise<BudgetSummary[]> {
  const id = parseWorkspaceId(workspaceId);
  const [budgets, expenses] = await Promise.all([
    (await collection()).find({ workspaceId: id, month }).toArray(),
    getMonthlyExpenseByCategory(workspaceId, month),
  ]);

  const spentByCategory = new Map(expenses.map((expense) => [expense._id, expense.spent]));
  const categories = new Map<string, { limit: number; spent: number }>();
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
      const status: BudgetStatus = values.limit <= 0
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

export async function upsertBudget(
  workspaceId: string,
  month: string,
  category: string,
  limit: number,
): Promise<void> {
  await (await collection()).updateOne(
    { workspaceId: parseWorkspaceId(workspaceId), month, category },
    { $set: { limit }, $setOnInsert: { _id: new ObjectId(), workspaceId: parseWorkspaceId(workspaceId), month, category } },
    { upsert: true },
  );
}
