"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTransactions = getTransactions;
exports.postTransaction = postTransaction;
exports.patchTransaction = patchTransaction;
exports.deleteTransaction = deleteTransaction;
const transaction_model_1 = require("../models/transaction.model");
const schemas_1 = require("../validators/schemas");
async function getTransactions(request, response, next) {
    try {
        const filters = schemas_1.transactionListQuerySchema.parse(request.query);
        response.json(await (0, transaction_model_1.listTransactions)(filters));
    }
    catch (error) {
        next(error);
    }
}
async function postTransaction(request, response, next) {
    try {
        const { workspaceId, userId, ...input } = schemas_1.createTransactionSchema.parse(request.body);
        const transaction = await (0, transaction_model_1.insertTransaction)({ ...input, workspaceId, createdBy: userId });
        response.status(201).json(transaction);
    }
    catch (error) {
        next(error);
    }
}
async function patchTransaction(request, response, next) {
    try {
        const { workspaceId, userId: _userId, ...patch } = schemas_1.updateTransactionSchema.parse(request.body);
        response.json(await (0, transaction_model_1.updateTransaction)(String(request.params.id), workspaceId, patch));
    }
    catch (error) {
        next(error);
    }
}
async function deleteTransaction(request, response, next) {
    try {
        const { workspaceId } = schemas_1.deleteTransactionQuerySchema.parse(request.query);
        await (0, transaction_model_1.removeTransaction)(String(request.params.id), workspaceId);
        response.status(204).send();
    }
    catch (error) {
        next(error);
    }
}
