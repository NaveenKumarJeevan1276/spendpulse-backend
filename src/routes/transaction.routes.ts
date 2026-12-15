import { Router } from "express";
import {
  deleteTransaction,
  getTransactions,
  patchTransaction,
  postTransaction,
} from "../controllers/transaction.controller";
import { requireWorkspaceAdmin } from "../middlewares/roleGuard";

const router = Router();
router.get("/", getTransactions);
router.post("/", requireWorkspaceAdmin, postTransaction);
router.patch("/:id", requireWorkspaceAdmin, patchTransaction);
router.delete("/:id", requireWorkspaceAdmin, deleteTransaction);

export default router;
