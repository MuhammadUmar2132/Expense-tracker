const User = require("../models/User");
const Reminder = require("../models/Reminder");
const { signToken } = require("../utils/jwt");

const DEFAULT_REMINDERS = [
  { title: "Daily Expense Reminder", subtitle: "Every day at 09:00 PM", icon: "calendar", enabled: true },
  { title: "Budget Alert", subtitle: "When 80% budget is used", icon: "bag-handle", enabled: true },
  { title: "Bill Reminder", subtitle: "5th of every month", icon: "document-text", enabled: true },
  { title: "Weekly Report", subtitle: "Every Sunday at 08:00 PM", icon: "bar-chart", enabled: false },
];

async function register(req, res) {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: "name, email and password are required" });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) return res.status(409).json({ message: "Email already registered" });

  const user = await User.create({ name, email, password });
  await Reminder.insertMany(DEFAULT_REMINDERS.map((r) => ({ ...r, user: user._id })));

  const token = signToken(user._id);
  res.status(201).json({ token, user });
}

async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "email and password are required" });
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = signToken(user._id);
  res.json({ token, user });
}

async function me(req, res) {
  res.json({ user: req.user });
}

module.exports = { register, login, me };
