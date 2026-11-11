const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    variantId: { type: mongoose.Schema.Types.ObjectId },
    name: String,
    image: String,
    variantName: String,
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: Number,
  },
  { _id: false },
);

const STATUS = [
  "pending",
  "confirmed",
  "shipping",
  "delivered",
  "completed",
  "cancelled",
  "returned",
];

const schema = new mongoose.Schema(
  {
    subOrderCode: { type: String, required: true, unique: true },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [itemSchema],
    subtotal: { type: Number, default: 0 },
    shippingFee: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    commissionRate: { type: Number, default: 0 },
    commissionAmount: { type: Number, default: 0 },
    sellerRevenue: { type: Number, default: 0 },
    status: { type: String, enum: STATUS, default: "pending" },
    statusHistory: [
      {
        status: String,
        at: { type: Date, default: Date.now },
        by: String,
        note: String,
        _id: false,
      },
    ],
    shipping: { carrier: String, trackingCode: String },
    confirmedAt: Date,
    shippedAt: Date,
    deliveredAt: Date,
    completedAt: Date,
    cancelledAt: Date,
    cancelReason: String,
    cancelledBy: { type: String, enum: ["buyer", "seller", "admin"] },
  },
  { timestamps: true },
);

schema.index({ storeId: 1, status: 1, createdAt: -1 });

// Tính lineTotal, tiền hàng và hoa hồng
schema.pre("save", function () {
  this.items.forEach((i) => {
    i.lineTotal = i.price * i.quantity;
  });
  this.subtotal = this.items.reduce((sum, i) => sum + i.lineTotal, 0);
  this.commissionAmount = Math.round(
    (this.subtotal * this.commissionRate) / 100,
  );
  this.sellerRevenue = this.subtotal - this.commissionAmount;
});

const SubOrder = mongoose.model("SubOrder", schema, "sub_orders");
module.exports = SubOrder;
