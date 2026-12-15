import { Router } from "express";
import { getBudgets, putBudget } from "../controllers/budget.controller";
import { requireWorkspaceAdmin } from "../middlewares/roleGuard";

const router = Router();
router.get("/", getBudgets);
router.put("/", requireWorkspaceAdmin, putBudget);

export default router;
