const express = require("express");
const Activity = require("../models/Activity");
const auth = require("../middleware/auth");

const router = express.Router();

// Only a logged-in user can see activity history
router.use(auth);

// Get the newest 50 activity records for this user
router.get("/", async (req, res) => {
  try {
    const activities = await Activity.find({ user: req.user })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(activities);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
