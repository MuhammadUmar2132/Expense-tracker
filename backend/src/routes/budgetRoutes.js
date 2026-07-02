const express = require("express");
const { getBudget, upsertBudget } = require("../controllers/budgetController");
const { requireAuth } = require("../middleware/auth");
const { asyncHandler } = require("../utils/asyncHandler");

const router = express.Router();
router.use(requireAuth);

router.get("/", asyncHandler(getBudget));
router.put("/", asyncHandler(upsertBudget));

module.exports = router;
