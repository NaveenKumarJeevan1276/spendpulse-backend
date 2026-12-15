import { NextFunction, Request, Response } from "express";
import {
  insertTransaction,
  listTransactions,
  removeTransaction,
  updateTransaction,
} from "../models/transaction.model";
import {
  createTransactionSchema,
  deleteTransactionQuerySchema,
  transactionListQuerySchema,
  updateTransactionSchema,
} from "../validators/schemas";

export async function getTransactions(request: Request, response: Response, next: NextFunction) {
  try {
    const filters = transactionListQuerySchema.parse(request.query);
    response.json(await listTransactions(filters));
  } catch (error) {
    next(error);
  }
}

export async function postTransaction(request: Request, response: Response, next: NextFunction) {
  try {
    const { workspaceId, userId, ...input } = createTransactionSchema.parse(request.body);
    const transaction = await insertTransaction({ ...input, workspaceId, createdBy: userId });
    response.status(201).json(transaction);
  } catch (error) {
    next(error);
  }
}

export async function patchTransaction(request: Request, response: Response, next: NextFunction) {
  try {
    const { workspaceId, userId: _userId, ...patch } = updateTransactionSchema.parse(request.body);
    response.json(await updateTransaction(String(request.params.id), workspaceId, patch));
  } catch (error) {
    next(error);
  }
}

export async function deleteTransaction(request: Request, response: Response, next: NextFunction) {
  try {
    const { workspaceId } = deleteTransactionQuerySchema.parse(request.query);
    await removeTransaction(String(request.params.id), workspaceId);
    response.status(204).send();
  } catch (error) {
    next(error);
  }
}
