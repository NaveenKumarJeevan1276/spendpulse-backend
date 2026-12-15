import { z } from "zod";

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ID");
const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Month must use YYYY-MM");
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD");

export const workspaceListQuerySchema = z.object({
  userId: z.string().trim().min(1),
  email: z.string().trim().email(),
});

export const createWorkspaceSchema = z.object({
  name: z.string().trim().min(1).max(100),
  currency: z.enum(["INR", "USD", "EUR"]),
  ownerId: z.string().trim().min(1),
  email: z.string().trim().email(),
});

export const transactionListQuerySchema = z.object({
  workspaceId: objectIdSchema,
  month: monthSchema.optional(),
  category: z.string().trim().min(1).optional(),
  type: z.enum(["income", "expense"]).optional(),
  search: z.string().trim().max(200).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const createTransactionSchema = z.object({
  workspaceId: objectIdSchema,
  userId: z.string().trim().min(1),
  title: z.string().trim().min(1).max(200),
  amount: z.number().positive().finite(),
  type: z.enum(["income", "expense"]),
  category: z.string().trim().min(1).max(100),
  paymentMethod: z.string().trim().min(1).max(100),
  date: dateSchema,
});

export const updateTransactionSchema = z.object({
  workspaceId: objectIdSchema,
  userId: z.string().trim().min(1),
  title: z.string().trim().min(1).max(200).optional(),
  amount: z.number().positive().finite().optional(),
  type: z.enum(["income", "expense"]).optional(),
  category: z.string().trim().min(1).max(100).optional(),
  paymentMethod: z.string().trim().min(1).max(100).optional(),
  date: dateSchema.optional(),
}).refine(
  (value) => Object.keys(value).some((key) => key !== "workspaceId" && key !== "userId"),
  "At least one transaction field must be provided",
);

export const deleteTransactionQuerySchema = z.object({
  workspaceId: objectIdSchema,
  userId: z.string().trim().min(1),
});

export const analyticsQuerySchema = z.object({
  workspaceId: objectIdSchema,
  month: monthSchema,
});

export const budgetListQuerySchema = z.object({
  workspaceId: objectIdSchema,
  month: monthSchema,
});

export const upsertBudgetSchema = z.object({
  workspaceId: objectIdSchema,
  userId: z.string().trim().min(1),
  month: monthSchema,
  category: z.string().trim().min(1).max(100),
  limit: z.number().positive().finite(),
});
