import "dotenv/config";
import cors from "cors";
import express from "express";
import swaggerUi from "swagger-ui-express";
import { connectToDatabase, pingDatabase } from "./config/db";
import { swaggerSpec } from "./config/swagger";
import { errorHandler } from "./middlewares/errorHandler";
import analyticsRoutes from "./routes/analytics.routes";
import budgetRoutes from "./routes/budget.routes";
import transactionRoutes from "./routes/transaction.routes";
import workspaceRoutes from "./routes/workspace.routes";

const app = express();
const port = Number(process.env.PORT || 5000);

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", async (_request, response, next) => {
  try {
    await pingDatabase();
    response.json({ status: "connected", database: process.env.MONGODB_DB_NAME || "spendpulse" });
  } catch (error) {
    next(error);
  }
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api/workspaces", workspaceRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/budgets", budgetRoutes);
app.use(errorHandler);

async function startServer(): Promise<void> {
  await connectToDatabase();
  app.listen(port, () => {
    console.log(`SpendPulse API listening on port ${port}`);
  });
}

startServer().catch((error: unknown) => {
  console.error("Failed to start SpendPulse API", error);
  process.exitCode = 1;
});

export { app };
