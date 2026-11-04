const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    shopName: { type: String, required: true, trim: true },
    shopCategory: String,
    shopCity: String,
    shopDesc: String,
    ownerName: String,
    phone: String,
    idNumber: { type: String, select: false },
    idImages: { type: [String], select: false },
    agreedPolicyAt: Date,
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reviewedAt: Date,
    rejectReason: String,
  },
  { timestamps: true },
);

// Che số CCCD khi hiển thị
schema.virtual("maskedIdNumber").get(function () {
  return this.idNumber ? "********" + this.idNumber.slice(-4) : undefined;
});

const SellerApplication = mongoose.model(
  "SellerApplication",
  schema,
  "seller_applications",
);
module.exports = SellerApplication;
