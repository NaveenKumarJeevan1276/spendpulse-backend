"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const mongodb_1 = require("mongodb");
const zod_1 = require("zod");
const types_1 = require("../types");
const errorHandler = (error, _request, response, _next) => {
    if (error instanceof zod_1.ZodError) {
        response.status(400).json({
            error: "Validation failed",
            details: error.issues.map((issue) => ({
                path: issue.path.join("."),
                message: issue.message,
            })),
        });
        return;
    }
    if (error instanceof types_1.HttpError) {
        response.status(error.statusCode).json({ error: error.message });
        return;
    }
    if (error instanceof mongodb_1.MongoServerError && error.code === 11000) {
        response.status(409).json({ error: "A record with these values already exists" });
        return;
    }
    console.error("Unhandled request error", error);
    response.status(500).json({ error: "Internal server error" });
};
exports.errorHandler = errorHandler;
