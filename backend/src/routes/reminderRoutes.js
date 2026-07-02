const express = require("express");
const {
  listReminders,
  createReminder,
  updateReminder,
  deleteReminder,
} = require("../controllers/reminderController");
const { requireAuth } = require("../middleware/auth");
const { asyncHandler } = require("../utils/asyncHandler");

const router = express.Router();
router.use(requireAuth);

router.get("/", asyncHandler(listReminders));
router.post("/", asyncHandler(createReminder));
router.put("/:id", asyncHandler(updateReminder));
router.delete("/:id", asyncHandler(deleteReminder));

module.exports = router;
