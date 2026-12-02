const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    sku: { type: String, required: true, unique: true },
    category: { type: String, default: "General" },
    quantity: { type: Number, default: 0 },
    reorderPoint: { type: Number, default: 5 },
    location: { type: String, default: "" },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Item", itemSchema);

// The Item one is the heart of the app — name, SKU, category, how many you have, the reorder point that triggers the low-stock warning, and where it sits in the warehouse.