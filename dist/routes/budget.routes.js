"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const budget_controller_1 = require("../controllers/budget.controller");
const roleGuard_1 = require("../middlewares/roleGuard");
const router = (0, express_1.Router)();
router.get("/", budget_controller_1.getBudgets);
router.put("/", roleGuard_1.requireWorkspaceAdmin, budget_controller_1.putBudget);
exports.default = router;
