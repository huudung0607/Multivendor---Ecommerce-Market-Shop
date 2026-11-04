const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    title: String,
    scope: { type: String, enum: ["platform", "store"], default: "platform" },
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: function () {
        return this.scope === "store";
      },
    },
    type: {
      type: String,
      enum: ["percent", "fixed", "free_ship"],
      required: true,
    },
    value: { type: Number, default: 0 },
    maxDiscount: Number,
    minOrderValue: { type: Number, default: 0 },
    usageLimit: Number,
    usedCount: { type: Number, default: 0 },
    perUserLimit: { type: Number, default: 1 },
    startAt: Date,
    endAt: Date,
    active: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

schema.virtual("isExpired").get(function () {
  return !!this.endAt && this.endAt < new Date();
});

schema.virtual("isAvailable").get(function () {
  const now = new Date();
  return (
    this.active &&
    (!this.startAt || this.startAt <= now) &&
    !this.isExpired &&
    (this.usageLimit == null || this.usedCount < this.usageLimit)
  );
});

// Số tiền giảm (có giới hạn maxDiscount)
schema.methods.calcDiscount = function (amount) {
  if (this.type === "percent") {
    const discount = Math.round((amount * this.value) / 100);
    return this.maxDiscount ? Math.min(discount, this.maxDiscount) : discount;
  }
  if (this.type === "fixed") return Math.min(this.value, amount);
  return 0;
};

const Voucher = mongoose.model("Voucher", schema, "vouchers");
module.exports = Voucher;
