const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    orderCode: { type: String, required: true, unique: true },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    subOrderIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "SubOrder" }],
    // snapshot địa chỉ giao hàng tại thời điểm đặt
    shippingAddress: {
      receiverName: String,
      receiverPhone: String,
      province: String,
      district: String,
      ward: String,
      street: String,
    },
    subtotal: { type: Number, default: 0 },
    shippingFee: { type: Number, default: 0 },
    discountShipping: { type: Number, default: 0 },
    discountVoucher: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    voucherCode: String,
    paymentMethod: {
      type: String,
      enum: ["cod", "bank_transfer", "e_wallet", "vnpay"],
      default: "cod",
    },
    paymentStatus: {
      type: String,
      enum: ["unpaid", "paid", "refunded"],
      default: "unpaid",
    },
    paidAt: Date,
    note: String,
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "cancelled"],
      default: "pending",
    },
  },
  { timestamps: true },
);

schema.index({ userId: 1, createdAt: -1 });

// Tự tính totalAmount
schema.pre("save", function () {
  this.totalAmount = Math.max(
    0,
    this.subtotal +
      this.shippingFee -
      this.discountShipping -
      this.discountVoucher,
  );
});

const Order = mongoose.model("Order", schema, "orders");
module.exports = Order;
