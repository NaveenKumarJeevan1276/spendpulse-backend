"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.swaggerSpec = void 0;
const idParameter = {
    name: "workspaceId",
    in: "query",
    required: true,
    schema: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
};
const jsonRequest = (schema) => ({
    required: true,
    content: { "application/json": { schema } },
});
const errorResponse = {
    description: "Validation, authorization, or server error",
    content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
};
exports.swaggerSpec = {
    openapi: "3.0.3",
    info: {
        title: "SpendPulse Backend API",
        version: "1.0.0",
        description: "Multi-tenant expense and budget analytics REST API.",
    },
    servers: [{ url: "http://localhost:5000", description: "Local development server" }],
    tags: [
        { name: "Health" },
        { name: "Workspaces" },
        { name: "Transactions" },
        { name: "Analytics" },
        { name: "Budgets" },
    ],
    paths: {
        "/api/health": {
            get: {
                tags: ["Health"],
                summary: "Check API and MongoDB connectivity",
                responses: {
                    "200": {
                        description: "Database connection is healthy",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    required: ["status", "database"],
                                    properties: {
                                        status: { type: "string", enum: ["connected"] },
                                        database: { type: "string", example: "spendpulse" },
                                    },
                                },
                            },
                        },
                    },
                    "500": errorResponse,
                },
            },
        },
        "/api/workspaces": {
            get: {
                tags: ["Workspaces"],
                summary: "List workspaces for a user, seeding Personal when none exist",
                parameters: [
                    { name: "userId", in: "query", required: true, schema: { type: "string" } },
                    { name: "email", in: "query", required: true, schema: { type: "string", format: "email" } },
                ],
                responses: {
                    "200": {
                        description: "Workspace list",
                        content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Workspace" } } } },
                    },
                    "400": errorResponse,
                    "500": errorResponse,
                },
            },
            post: {
                tags: ["Workspaces"],
                summary: "Create a workspace with the owner as an admin",
                requestBody: jsonRequest({ $ref: "#/components/schemas/CreateWorkspace" }),
                responses: {
                    "201": {
                        description: "Workspace created",
                        content: { "application/json": { schema: { $ref: "#/components/schemas/Workspace" } } },
                    },
                    "400": errorResponse,
                    "500": errorResponse,
                },
            },
        },
        "/api/transactions": {
            get: {
                tags: ["Transactions"],
                summary: "List filtered, paginated transactions",
                parameters: [
                    idParameter,
                    { name: "month", in: "query", schema: { type: "string", pattern: "^\\d{4}-(0[1-9]|1[0-2])$" } },
                    { name: "category", in: "query", schema: { type: "string" } },
                    { name: "type", in: "query", schema: { type: "string", enum: ["income", "expense"] } },
                    { name: "search", in: "query", schema: { type: "string" } },
                    { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
                    { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100, default: 20 } },
                ],
                responses: {
                    "200": {
                        description: "Paginated transaction results",
                        content: { "application/json": { schema: { $ref: "#/components/schemas/TransactionPage" } } },
                    },
                    "400": errorResponse,
                    "500": errorResponse,
                },
            },
            post: {
                tags: ["Transactions"],
                summary: "Create a transaction (workspace admin required)",
                description: "The request includes workspaceId and userId for membership-role checks.",
                requestBody: jsonRequest({ $ref: "#/components/schemas/CreateTransaction" }),
                responses: {
                    "201": {
                        description: "Transaction created",
                        content: { "application/json": { schema: { $ref: "#/components/schemas/Transaction" } } },
                    },
                    "400": errorResponse,
                    "403": errorResponse,
                    "500": errorResponse,
                },
            },
        },
        "/api/transactions/{id}": {
            patch: {
                tags: ["Transactions"],
                summary: "Update a transaction (workspace admin required)",
                parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", pattern: "^[a-fA-F0-9]{24}$" } }],
                description: "workspaceId and userId are required in the body for membership-role checks.",
                requestBody: jsonRequest({ $ref: "#/components/schemas/UpdateTransaction" }),
                responses: {
                    "200": { description: "Updated transaction", content: { "application/json": { schema: { $ref: "#/components/schemas/Transaction" } } } },
                    "400": errorResponse,
                    "403": errorResponse,
                    "404": errorResponse,
                    "500": errorResponse,
                },
            },
            delete: {
                tags: ["Transactions"],
                summary: "Delete a transaction (workspace admin required)",
                parameters: [
                    { name: "id", in: "path", required: true, schema: { type: "string", pattern: "^[a-fA-F0-9]{24}$" } },
                    idParameter,
                    { name: "userId", in: "query", required: true, schema: { type: "string" } },
                ],
                responses: {
                    "204": { description: "Transaction deleted" },
                    "400": errorResponse,
                    "403": errorResponse,
                    "404": errorResponse,
                    "500": errorResponse,
                },
            },
        },
        "/api/analytics": {
            get: {
                tags: ["Analytics"],
                summary: "Get monthly KPI, expense category breakdown, and daily trend",
                parameters: [
                    idParameter,
                    { name: "month", in: "query", required: true, schema: { type: "string", pattern: "^\\d{4}-(0[1-9]|1[0-2])$" } },
                ],
                responses: {
                    "200": { description: "Monthly analytics", content: { "application/json": { schema: { $ref: "#/components/schemas/Analytics" } } } },
                    "400": errorResponse,
                    "500": errorResponse,
                },
            },
        },
        "/api/budgets": {
            get: {
                tags: ["Budgets"],
                summary: "Get monthly budgets with actual spending",
                parameters: [
                    idParameter,
                    { name: "month", in: "query", required: true, schema: { type: "string", pattern: "^\\d{4}-(0[1-9]|1[0-2])$" } },
                ],
                responses: {
                    "200": {
                        description: "Budget and spending summaries",
                        content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/BudgetSummary" } } } },
                    },
                    "400": errorResponse,
                    "500": errorResponse,
                },
            },
            put: {
                tags: ["Budgets"],
                summary: "Create or update a monthly category budget (workspace admin required)",
                requestBody: jsonRequest({ $ref: "#/components/schemas/UpsertBudget" }),
                responses: {
                    "200": { description: "Budget saved", content: { "application/json": { schema: { $ref: "#/components/schemas/UpsertBudget" } } } },
                    "400": errorResponse,
                    "403": errorResponse,
                    "500": errorResponse,
                },
            },
        },
    },
    components: {
        schemas: {
            Error: {
                type: "object",
                required: ["error"],
                properties: { error: { type: "string" }, details: { type: "array", items: { type: "object" } } },
            },
            Member: {
                type: "object",
                required: ["userId", "email", "role"],
                properties: {
                    userId: { type: "string" },
                    email: { type: "string", format: "email" },
                    role: { type: "string", enum: ["admin", "viewer"] },
                },
            },
            Workspace: {
                type: "object",
                required: ["_id", "name", "currency", "ownerId", "members", "createdAt"],
                properties: {
                    _id: { type: "string" },
                    name: { type: "string" },
                    currency: { type: "string", enum: ["INR", "USD", "EUR"] },
                    ownerId: { type: "string" },
                    members: { type: "array", items: { $ref: "#/components/schemas/Member" } },
                    createdAt: { type: "string", format: "date-time" },
                },
            },
            CreateWorkspace: {
                type: "object",
                required: ["name", "currency", "ownerId", "email"],
                properties: {
                    name: { type: "string", minLength: 1, maxLength: 100 },
                    currency: { type: "string", enum: ["INR", "USD", "EUR"] },
                    ownerId: { type: "string" },
                    email: { type: "string", format: "email" },
                },
            },
            Transaction: {
                type: "object",
                required: ["_id", "workspaceId", "title", "amount", "type", "category", "paymentMethod", "date", "createdBy", "createdAt"],
                properties: {
                    _id: { type: "string" },
                    workspaceId: { type: "string" },
                    title: { type: "string" },
                    amount: { type: "number", exclusiveMinimum: 0 },
                    type: { type: "string", enum: ["income", "expense"] },
                    category: { type: "string" },
                    paymentMethod: { type: "string" },
                    date: { type: "string", format: "date" },
                    createdBy: { type: "string" },
                    createdAt: { type: "string", format: "date-time" },
                },
            },
            CreateTransaction: {
                type: "object",
                required: ["workspaceId", "userId", "title", "amount", "type", "category", "paymentMethod", "date"],
                properties: {
                    workspaceId: { type: "string" },
                    userId: { type: "string" },
                    title: { type: "string" },
                    amount: { type: "number", exclusiveMinimum: 0 },
                    type: { type: "string", enum: ["income", "expense"] },
                    category: { type: "string" },
                    paymentMethod: { type: "string" },
                    date: { type: "string", format: "date" },
                },
            },
            UpdateTransaction: {
                type: "object",
                required: ["workspaceId", "userId"],
                properties: {
                    workspaceId: { type: "string" },
                    userId: { type: "string" },
                    title: { type: "string" },
                    amount: { type: "number", exclusiveMinimum: 0 },
                    type: { type: "string", enum: ["income", "expense"] },
                    category: { type: "string" },
                    paymentMethod: { type: "string" },
                    date: { type: "string", format: "date" },
                },
            },
            TransactionPage: {
                type: "object",
                required: ["data", "total", "page", "totalPages"],
                properties: {
                    data: { type: "array", items: { $ref: "#/components/schemas/Transaction" } },
                    total: { type: "integer" },
                    page: { type: "integer" },
                    totalPages: { type: "integer" },
                },
            },
            Analytics: {
                type: "object",
                required: ["kpi", "byCategory", "dailyTrend"],
                properties: {
                    kpi: {
                        type: "object",
                        required: ["totalIncome", "totalExpense", "netSavings", "savingsRate"],
                        properties: {
                            totalIncome: { type: "number" },
                            totalExpense: { type: "number" },
                            netSavings: { type: "number" },
                            savingsRate: { type: "number" },
                        },
                    },
                    byCategory: {
                        type: "array",
                        items: {
                            type: "object",
                            required: ["category", "total", "percentage"],
                            properties: {
                                category: { type: "string" },
                                total: { type: "number" },
                                percentage: { type: "number" },
                            },
                        },
                    },
                    dailyTrend: {
                        type: "array",
                        items: {
                            type: "object",
                            required: ["date", "income", "expense"],
                            properties: {
                                date: { type: "string", format: "date" },
                                income: { type: "number" },
                                expense: { type: "number" },
                            },
                        },
                    },
                },
            },
            BudgetSummary: {
                type: "object",
                required: ["category", "limit", "spent", "percentage", "status"],
                properties: {
                    category: { type: "string" },
                    limit: { type: "number" },
                    spent: { type: "number" },
                    percentage: { type: "number" },
                    status: { type: "string", enum: ["healthy", "warning", "exceeded"] },
                },
            },
            UpsertBudget: {
                type: "object",
                required: ["workspaceId", "userId", "month", "category", "limit"],
                properties: {
                    workspaceId: { type: "string" },
                    userId: { type: "string" },
                    month: { type: "string", pattern: "^\\d{4}-(0[1-9]|1[0-2])$" },
                    category: { type: "string" },
                    limit: { type: "number", exclusiveMinimum: 0 },
                },
            },
        },
    },
};
