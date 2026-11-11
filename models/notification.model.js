const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["order", "promotion", "system", "review"],
      default: "system",
    },
    title: String,
    content: String,
    link: String,
    refId: mongoose.Schema.Types.ObjectId,
    read: { type: Boolean, default: false },
    readAt: Date,
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

schema.index({ userId: 1, read: 1, createdAt: -1 });
// TTL: tự xóa sau 90 ngày
schema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 });

const Notification = mongoose.model("Notification", schema, "notifications");
module.exports = Notification;
