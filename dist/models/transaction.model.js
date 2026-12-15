"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listTransactions = listTransactions;
exports.insertTransaction = insertTransaction;
exports.updateTransaction = updateTransaction;
exports.removeTransaction = removeTransaction;
exports.getAnalytics = getAnalytics;
exports.getMonthlyExpenseByCategory = getMonthlyExpenseByCategory;
const mongodb_1 = require("mongodb");
const types_1 = require("../types");
const db_1 = require("../config/db");
async function collection() {
    return (await (0, db_1.getDb)()).collection("transactions");
}
function parseObjectId(value, label) {
    if (!mongodb_1.ObjectId.isValid(value) || !/^[a-f\d]{24}$/i.test(value)) {
        throw new types_1.HttpError(400, `Invalid ${label}`);
    }
    return new mongodb_1.ObjectId(value);
}
async function listTransactions(filters) {
    const workspaceId = parseObjectId(filters.workspaceId, "workspaceId");
    const match = { workspaceId };
    if (filters.month) {
        match.date = { $gte: `${filters.month}-01`, $lte: `${filters.month}-31` };
    }
    if (filters.category)
        match.category = filters.category;
    if (filters.type)
        match.type = filters.type;
    if (filters.search)
        match.title = { $regex: escapeRegex(filters.search), $options: "i" };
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
async function insertTransaction(input) {
    const document = {
        ...input,
        _id: new mongodb_1.ObjectId(),
        workspaceId: parseObjectId(input.workspaceId, "workspaceId"),
        createdAt: new Date(),
    };
    await (await collection()).insertOne(document);
    return serializeTransaction(document);
}
async function updateTransaction(id, workspaceId, patch) {
    const result = await (await collection()).findOneAndUpdate({
        _id: parseObjectId(id, "transaction id"),
        workspaceId: parseObjectId(workspaceId, "workspaceId"),
    }, { $set: patch }, { returnDocument: "after" });
    if (!result)
        throw new types_1.HttpError(404, "Transaction not found");
    return serializeTransaction(result);
}
async function removeTransaction(id, workspaceId) {
    const result = await (await collection()).deleteOne({
        _id: parseObjectId(id, "transaction id"),
        workspaceId: parseObjectId(workspaceId, "workspaceId"),
    });
    if (result.deletedCount === 0)
        throw new types_1.HttpError(404, "Transaction not found");
}
async function getAnalytics(workspaceId, month) {
    const id = parseObjectId(workspaceId, "workspaceId");
    const startDate = `${month}-01`;
    const [result] = await (await collection()).aggregate([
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
async function getMonthlyExpenseByCategory(workspaceId, month) {
    return (await collection()).aggregate([
        {
            $match: {
                workspaceId: parseObjectId(workspaceId, "workspaceId"),
                type: "expense",
                date: { $gte: `${month}-01`, $lte: `${month}-31` },
            },
        },
        { $group: { _id: "$category", spent: { $sum: "$amount" } } },
    ]).toArray();
}
function serializeTransaction(document) {
    return { ...document, _id: document._id.toHexString(), workspaceId: document.workspaceId.toHexString() };
}
function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
