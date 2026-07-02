const mongoose = require("mongoose");

const goalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    icon: { type: String, default: "flag" },
    color: { type: String, default: "#5B8DEF" },
    bg: { type: String, default: "#E8EFFD" },
    target: { type: Number, required: true, min: 0 },
    saved: { type: Number, required: true, default: 0, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Goal", goalSchema);
