"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
require("dotenv/config");
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const db_1 = require("./config/db");
const swagger_1 = require("./config/swagger");
const errorHandler_1 = require("./middlewares/errorHandler");
const analytics_routes_1 = __importDefault(require("./routes/analytics.routes"));
const budget_routes_1 = __importDefault(require("./routes/budget.routes"));
const transaction_routes_1 = __importDefault(require("./routes/transaction.routes"));
const workspace_routes_1 = __importDefault(require("./routes/workspace.routes"));
const app = (0, express_1.default)();
exports.app = app;
const port = Number(process.env.PORT || 5000);
app.use((0, cors_1.default)({ origin: "http://localhost:5173" }));
app.use(express_1.default.json({ limit: "1mb" }));
app.get("/api/health", async (_request, response, next) => {
    try {
        await (0, db_1.pingDatabase)();
        response.json({ status: "connected", database: process.env.MONGODB_DB_NAME || "spendpulse" });
    }
    catch (error) {
        next(error);
    }
});
app.use("/api-docs", swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swagger_1.swaggerSpec));
app.use("/api/workspaces", workspace_routes_1.default);
app.use("/api/transactions", transaction_routes_1.default);
app.use("/api/analytics", analytics_routes_1.default);
app.use("/api/budgets", budget_routes_1.default);
app.use(errorHandler_1.errorHandler);
async function startServer() {
    await (0, db_1.connectToDatabase)();
    app.listen(port, () => {
        console.log(`SpendPulse API listening on port ${port}`);
    });
}
startServer().catch((error) => {
    console.error("Failed to start SpendPulse API", error);
    process.exitCode = 1;
});
