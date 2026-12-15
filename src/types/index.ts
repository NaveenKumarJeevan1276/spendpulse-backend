import { ObjectId } from "mongodb";

export type Currency = "INR" | "USD" | "EUR";
export type WorkspaceRole = "admin" | "viewer";
export type TransactionType = "income" | "expense";
export type BudgetStatus = "healthy" | "warning" | "exceeded";

export interface WorkspaceMember {
  userId: string;
  email: string;
  role: WorkspaceRole;
}

export interface WorkspaceDocument {
  _id: ObjectId;
  name: string;
  currency: Currency;
  ownerId: string;
  members: WorkspaceMember[];
  createdAt: Date;
}

export interface TransactionDocument {
  _id: ObjectId;
  workspaceId: ObjectId;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  paymentMethod: string;
  date: string;
  createdBy: string;
  createdAt: Date;
}

export interface BudgetDocument {
  _id: ObjectId;
  workspaceId: ObjectId;
  month: string;
  category: string;
  limit: number;
}

export interface TransactionFilters {
  workspaceId: string;
  month?: string;
  category?: string;
  type?: TransactionType;
  search?: string;
  page: number;
  limit: number;
}

export interface TransactionPage {
  data: Array<Omit<TransactionDocument, "_id" | "workspaceId"> & {
    _id: string;
    workspaceId: string;
  }>;
  total: number;
  page: number;
  totalPages: number;
}

export interface AnalyticsResult {
  kpi: {
    totalIncome: number;
    totalExpense: number;
    netSavings: number;
    savingsRate: number;
  };
  byCategory: Array<{ category: string; total: number; percentage: number }>;
  dailyTrend: Array<{ date: string; income: number; expense: number }>;
}

export interface BudgetSummary {
  category: string;
  limit: number;
  spent: number;
  percentage: number;
  status: BudgetStatus;
}

export class HttpError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}
