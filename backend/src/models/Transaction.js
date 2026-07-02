const mongoose = require("mongoose");
const { CATEGORY_KEYS } = require("../utils/categories");

const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["expense", "income"], required: true },
    category: { type: String, enum: CATEGORY_KEYS, required: true },
    amount: { type: Number, required: true, min: 0 },
    note: { type: String, default: "", trim: true },
    method: { type: String, default: "Cash" },
    date: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true }
);

transactionSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model("Transaction", transactionSchema);
