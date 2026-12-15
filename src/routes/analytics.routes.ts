import { Router } from "express";
import { getWorkspaceAnalytics } from "../controllers/analytics.controller";

const router = Router();
router.get("/", getWorkspaceAnalytics);

export default router;
