"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const workspace_controller_1 = require("../controllers/workspace.controller");
const router = (0, express_1.Router)();
router.get("/", workspace_controller_1.listWorkspaces);
router.post("/", workspace_controller_1.postWorkspace);
exports.default = router;
