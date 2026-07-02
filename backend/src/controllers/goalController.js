const Goal = require("../models/Goal");

async function listGoals(req, res) {
  const goals = await Goal.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ goals });
}

async function createGoal(req, res) {
  const { title, icon, color, bg, target, saved } = req.body;
  if (!title || target === undefined) {
    return res.status(400).json({ message: "title and target are required" });
  }
  const goal = await Goal.create({ user: req.user._id, title, icon, color, bg, target, saved });
  res.status(201).json({ goal });
}

async function updateGoal(req, res) {
  const goal = await Goal.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, {
    new: true,
    runValidators: true,
  });
  if (!goal) return res.status(404).json({ message: "Goal not found" });
  res.json({ goal });
}

async function deleteGoal(req, res) {
  const goal = await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!goal) return res.status(404).json({ message: "Goal not found" });
  res.json({ message: "Goal deleted" });
}

module.exports = { listGoals, createGoal, updateGoal, deleteGoal };
