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
// Delete one activity record belonging to this user
router.delete('/:id', async (req, res) => {
  try {
    const activity = await Activity.findOneAndDelete({
      _id: req.params.id,
      user: req.user,
    });

    if (!activity) {
      return res.status(404).json({ message: 'Activity record not found' });
    }

    res.json({ message: 'Activity record deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
