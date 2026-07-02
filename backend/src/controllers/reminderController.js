const Reminder = require("../models/Reminder");

async function listReminders(req, res) {
  const reminders = await Reminder.find({ user: req.user._id }).sort({ createdAt: 1 });
  res.json({ reminders });
}

async function createReminder(req, res) {
  const { title, subtitle, icon, enabled } = req.body;
  if (!title) return res.status(400).json({ message: "title is required" });
  const reminder = await Reminder.create({ user: req.user._id, title, subtitle, icon, enabled });
  res.status(201).json({ reminder });
}

async function updateReminder(req, res) {
  const reminder = await Reminder.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, {
    new: true,
    runValidators: true,
  });
  if (!reminder) return res.status(404).json({ message: "Reminder not found" });
  res.json({ reminder });
}

async function deleteReminder(req, res) {
  const reminder = await Reminder.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!reminder) return res.status(404).json({ message: "Reminder not found" });
  res.json({ message: "Reminder deleted" });
}

module.exports = { listReminders, createReminder, updateReminder, deleteReminder };
