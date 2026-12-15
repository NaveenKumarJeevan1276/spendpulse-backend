"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.upsertBudgetSchema = exports.budgetListQuerySchema = exports.analyticsQuerySchema = exports.deleteTransactionQuerySchema = exports.updateTransactionSchema = exports.createTransactionSchema = exports.transactionListQuerySchema = exports.createWorkspaceSchema = exports.workspaceListQuerySchema = void 0;
const zod_1 = require("zod");
const objectIdSchema = zod_1.z.string().regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ID");
const monthSchema = zod_1.z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Month must use YYYY-MM");
const dateSchema = zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD");
exports.workspaceListQuerySchema = zod_1.z.object({
    userId: zod_1.z.string().trim().min(1),
    email: zod_1.z.string().trim().email(),
});
exports.createWorkspaceSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(1).max(100),
    currency: zod_1.z.enum(["INR", "USD", "EUR"]),
    ownerId: zod_1.z.string().trim().min(1),
    email: zod_1.z.string().trim().email(),
});
exports.transactionListQuerySchema = zod_1.z.object({
    workspaceId: objectIdSchema,
    month: monthSchema.optional(),
    category: zod_1.z.string().trim().min(1).optional(),
    type: zod_1.z.enum(["income", "expense"]).optional(),
    search: zod_1.z.string().trim().max(200).optional(),
    page: zod_1.z.coerce.number().int().min(1).default(1),
    limit: zod_1.z.coerce.number().int().min(1).max(100).default(20),
});
exports.createTransactionSchema = zod_1.z.object({
    workspaceId: objectIdSchema,
    userId: zod_1.z.string().trim().min(1),
    title: zod_1.z.string().trim().min(1).max(200),
    amount: zod_1.z.number().positive().finite(),
    type: zod_1.z.enum(["income", "expense"]),
    category: zod_1.z.string().trim().min(1).max(100),
    paymentMethod: zod_1.z.string().trim().min(1).max(100),
    date: dateSchema,
});
exports.updateTransactionSchema = zod_1.z.object({
    workspaceId: objectIdSchema,
    userId: zod_1.z.string().trim().min(1),
    title: zod_1.z.string().trim().min(1).max(200).optional(),
    amount: zod_1.z.number().positive().finite().optional(),
    type: zod_1.z.enum(["income", "expense"]).optional(),
    category: zod_1.z.string().trim().min(1).max(100).optional(),
    paymentMethod: zod_1.z.string().trim().min(1).max(100).optional(),
    date: dateSchema.optional(),
}).refine((value) => Object.keys(value).some((key) => key !== "workspaceId" && key !== "userId"), "At least one transaction field must be provided");
exports.deleteTransactionQuerySchema = zod_1.z.object({
    workspaceId: objectIdSchema,
    userId: zod_1.z.string().trim().min(1),
});
exports.analyticsQuerySchema = zod_1.z.object({
    workspaceId: objectIdSchema,
    month: monthSchema,
});
exports.budgetListQuerySchema = zod_1.z.object({
    workspaceId: objectIdSchema,
    month: monthSchema,
});
exports.upsertBudgetSchema = zod_1.z.object({
    workspaceId: objectIdSchema,
    userId: zod_1.z.string().trim().min(1),
    month: monthSchema,
    category: zod_1.z.string().trim().min(1).max(100),
    limit: zod_1.z.number().positive().finite(),
});
