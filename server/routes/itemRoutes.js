const express = require("express");
const Item = require("../models/Item");
const auth = require("../middleware/auth");

const Activity = require("../models/Activity");
const router = express.Router();

// Every item route below requires a valid token
router.use(auth);

// Get all items (with optional search and category filter)
router.get("/", async (req, res) => {
  try {
    const query = { user: req.user };
    if (req.query.search) {
      query.$or = [
        { name: { $regex: req.query.search, $options: "i" } },
        { sku: { $regex: req.query.search, $options: "i" } },
      ];
    }
    if (req.query.category) query.category = req.query.category;
    const items = await Item.find(query).sort({ name: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Add a new item
router.post("/", async (req, res) => {
  try {
    const item = await Item.create({ ...req.body, user: req.user });
    res.status(201).json(item);
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ message: "That SKU already exists" });
    res.status(500).json({ message: "Server error" });
  }
});

// Edit an item
router.put("/:id", async (req, res) => {
  try {
    const item = await Item.findOneAndUpdate(
      { _id: req.params.id, user: req.user },
      req.body,
      { new: true },
    );
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Delete an item
router.delete("/:id", async (req, res) => {
  try {
    const item = await Item.findOneAndDelete({
      _id: req.params.id,
      user: req.user,
    });
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json({ message: "Item deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Stock in / stock out — body: { type: 'in' or 'out', amount: number }
router.patch("/:id/stock", async (req, res) => {
  try {
    const { type, amount } = req.body;
    const item = await Item.findOne({ _id: req.params.id, user: req.user });
    if (!item) return res.status(404).json({ message: "Item not found" });

    if (type === "in") {
      item.quantity += amount;
    } else if (type === "out") {
      if (amount > item.quantity) {
        return res.status(400).json({ message: "Not enough stock on hand" });
      }
      item.quantity -= amount;
    } else {
      return res.status(400).json({ message: "Type must be 'in' or 'out'" });
    }

    await item.save();

    await Activity.create({
      user: req.user,
      item: item._id,
      itemName: item.name,
      sku: item.sku,
      type,
      amount: Number(amount),
      quantityAfter: item.quantity,
    });

    res.json(item);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

// Each route only touches items belonging to the person logged in — that's what user: req.user does everywhere
// GET reads, POST creates, PUT updates, DELETE removes, PATCH changes part of something — those five cover almost every app you'll ever build
// The stock route is where your "never below zero" rule lives: if someone tries to take out more than you have, the server refuses
// The search part matches on name or SKU and ignores upper/lowercase — that's the $regex with the 'i' option
