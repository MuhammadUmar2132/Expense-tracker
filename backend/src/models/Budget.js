const mongoose = require("mongoose");
const { CATEGORY_KEYS } = require("../utils/categories");

const budgetSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    month: { type: String, required: true }, // "YYYY-MM"
    overallTotal: { type: Number, required: true, default: 0 },
    categories: [
      {
        category: { type: String, enum: CATEGORY_KEYS, required: true },
        total: { type: Number, required: true, min: 0 },
      },
    ],
  },
  { timestamps: true }
);

budgetSchema.index({ user: 1, month: 1 }, { unique: true });

module.exports = mongoose.model("Budget", budgetSchema);
