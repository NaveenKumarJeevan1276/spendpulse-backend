import { Router } from "express";
import { listWorkspaces, postWorkspace } from "../controllers/workspace.controller";

const router = Router();
router.get("/", listWorkspaces);
router.post("/", postWorkspace);

export default router;
