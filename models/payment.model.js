const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    method: {
      type: String,
      enum: ["cod", "bank_transfer", "e_wallet", "vnpay"],
      required: true,
    },
    provider: String,
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "success", "failed", "refunded"],
      default: "pending",
    },
    transactionId: String,
    rawResponse: mongoose.Schema.Types.Mixed,
    paidAt: Date,
  },
  { timestamps: true },
);

const Payment = mongoose.model("Payment", schema, "payments");
module.exports = Payment;
