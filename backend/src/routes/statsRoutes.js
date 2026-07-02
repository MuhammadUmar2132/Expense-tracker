const express = require("express");
const {
  getSummary,
  getBreakdown,
  getDailyTrend,
  getWeeklySeries,
  getTopExpenses,
} = require("../controllers/statsController");
const { requireAuth } = require("../middleware/auth");
const { asyncHandler } = require("../utils/asyncHandler");

const router = express.Router();
router.use(requireAuth);

router.get("/summary", asyncHandler(getSummary));
router.get("/breakdown", asyncHandler(getBreakdown));
router.get("/daily-trend", asyncHandler(getDailyTrend));
router.get("/weekly", asyncHandler(getWeeklySeries));
router.get("/top-expenses", asyncHandler(getTopExpenses));

module.exports = router;
