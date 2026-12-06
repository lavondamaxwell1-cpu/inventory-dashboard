const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    item: { type: mongoose.Schema.Types.ObjectId, ref: "Item" },
    itemName: { type: String, required: true },
    sku: { type: String, required: true },
    type: {
      type: String,
      enum: ["in", "out", "added", "edited", "deleted"],
      required: true,
    },
    amount: { type: Number, default: 0 },
    quantityAfter: { type: Number, default: 0 },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Activity", activitySchema);


//What this does: this is the form for each history record. It saves who made the change, which item changed, whether stock went in or out, how much changed, and the quantity left afterward. timestamps: true automatically saves the date and time.