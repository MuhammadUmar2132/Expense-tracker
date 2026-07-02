const express = require("express");
const { updateMe } = require("../controllers/userController");
const { requireAuth } = require("../middleware/auth");
const { asyncHandler } = require("../utils/asyncHandler");

const router = express.Router();

router.put("/me", requireAuth, asyncHandler(updateMe));

module.exports = router;
