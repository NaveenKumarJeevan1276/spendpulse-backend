"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getWorkspaceAnalytics = getWorkspaceAnalytics;
const transaction_model_1 = require("../models/transaction.model");
const schemas_1 = require("../validators/schemas");
async function getWorkspaceAnalytics(request, response, next) {
    try {
        const { workspaceId, month } = schemas_1.analyticsQuerySchema.parse(request.query);
        response.json(await (0, transaction_model_1.getAnalytics)(workspaceId, month));
    }
    catch (error) {
        next(error);
    }
}
