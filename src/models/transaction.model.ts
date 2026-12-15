import { Collection, ObjectId } from "mongodb";
import {
  AnalyticsResult,
  HttpError,
  TransactionDocument,
  TransactionFilters,
  TransactionType,
} from "../types";
import { getDb } from "../config/db";

async function collection(): Promise<Collection<TransactionDocument>> {
  return (await getDb()).collection<TransactionDocument>("transactions");
}

function parseObjectId(value: string, label: string): ObjectId {
  if (!ObjectId.isValid(value) || !/^[a-f\d]{24}$/i.test(value)) {
    throw new HttpError(400, `Invalid ${label}`);
  }
  return new ObjectId(value);
}

export async function listTransactions(filters: TransactionFilters) {
  const workspaceId = parseObjectId(filters.workspaceId, "workspaceId");
  const match: Record<string, unknown> = { workspaceId };
  if (filters.month) {
    match.date = { $gte: `${filters.month}-01`, $lte: `${filters.month}-31` };
  }
  if (filters.category) match.category = filters.category;
  if (filters.type) match.type = filters.type;
  if (filters.search) match.title = { $regex: escapeRegex(filters.search), $options: "i" };

  const transactions = await collection();
  const [data, total] = await Promise.all([
    transactions
      .find(match)
      .sort({ date: -1, createdAt: -1 })
      .skip((filters.page - 1) * filters.limit)
      .limit(filters.limit)
      .toArray(),
    transactions.countDocuments(match),
  ]);

  return {
    data: data.map(serializeTransaction),
    total,
    page: filters.page,
    totalPages: Math.ceil(total / filters.limit),
  };
}

export async function insertTransaction(
  input: Omit<TransactionDocument, "_id" | "createdAt" | "workspaceId"> & { workspaceId: string },
) {
  const document: TransactionDocument = {
    ...input,
    _id: new ObjectId(),
    workspaceId: parseObjectId(input.workspaceId, "workspaceId"),
    createdAt: new Date(),
  };
  await (await collection()).insertOne(document);
  return serializeTransaction(document);
}

export async function updateTransaction(
  id: string,
  workspaceId: string,
  patch: Partial<Pick<TransactionDocument, "title" | "amount" | "type" | "category" | "paymentMethod" | "date">>,
) {
  const result = await (await collection()).findOneAndUpdate(
    {
      _id: parseObjectId(id, "transaction id"),
      workspaceId: parseObjectId(workspaceId, "workspaceId"),
    },
    { $set: patch },
    { returnDocument: "after" },
  );
  if (!result) throw new HttpError(404, "Transaction not found");
  return serializeTransaction(result);
}

export async function removeTransaction(id: string, workspaceId: string): Promise<void> {
  const result = await (await collection()).deleteOne({
    _id: parseObjectId(id, "transaction id"),
    workspaceId: parseObjectId(workspaceId, "workspaceId"),
  });
  if (result.deletedCount === 0) throw new HttpError(404, "Transaction not found");
}

export async function getAnalytics(
  workspaceId: string,
  month: string,
): Promise<AnalyticsResult> {
  const id = parseObjectId(workspaceId, "workspaceId");
  const startDate = `${month}-01`;
  const [result] = await (await collection()).aggregate<{
    kpi: Array<{ totalIncome: number; totalExpense: number }>;
    byCategory: Array<{ category: string; total: number }>;
    dailyTrend: Array<{ date: string; income: number; expense: number }>;
  }>([
    { $match: { workspaceId: id, date: { $gte: startDate, $lte: `${month}-31` } } },
    {
      $facet: {
        kpi: [
          {
            $group: {
              _id: null,
              totalIncome: {
                $sum: { $cond: [{ $eq: ["$type", "income"] }, "$amount", 0] },
              },
              totalExpense: {
                $sum: { $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0] },
              },
            },
          },
        ],
        byCategory: [
          { $match: { type: "expense" } },
          { $group: { _id: "$category", total: { $sum: "$amount" } } },
          { $sort: { total: -1 } },
          { $project: { _id: 0, category: "$_id", total: 1 } },
        ],
        dailyTrend: [
          {
            $group: {
              _id: "$date",
              income: {
                $sum: { $cond: [{ $eq: ["$type", "income"] }, "$amount", 0] },
              },
              expense: {
                $sum: { $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0] },
              },
            },
          },
          { $sort: { _id: 1 } },
          { $project: { _id: 0, date: "$_id", income: 1, expense: 1 } },
        ],
      },
    },
  ]).toArray();

  const totalIncome = result?.kpi[0]?.totalIncome ?? 0;
  const totalExpense = result?.kpi[0]?.totalExpense ?? 0;
  return {
    kpi: {
      totalIncome,
      totalExpense,
      netSavings: totalIncome - totalExpense,
      savingsRate: totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0,
    },
    byCategory: (result?.byCategory ?? []).map(({ category, total }) => ({
      category,
      total,
      percentage: totalExpense > 0 ? (total / totalExpense) * 100 : 0,
    })),
    dailyTrend: result?.dailyTrend ?? [],
  };
}

export async function getMonthlyExpenseByCategory(workspaceId: string, month: string) {
  return (await collection()).aggregate<{ _id: string; spent: number }>([
    {
      $match: {
        workspaceId: parseObjectId(workspaceId, "workspaceId"),
        type: "expense" satisfies TransactionType,
        date: { $gte: `${month}-01`, $lte: `${month}-31` },
      },
    },
    { $group: { _id: "$category", spent: { $sum: "$amount" } } },
  ]).toArray();
}

function serializeTransaction(document: TransactionDocument) {
  return { ...document, _id: document._id.toHexString(), workspaceId: document.workspaceId.toHexString() };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
