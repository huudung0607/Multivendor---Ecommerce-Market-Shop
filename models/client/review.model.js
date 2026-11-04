const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: "Store" },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    subOrderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubOrder",
      required: true,
    },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: String,
    images: [String],
    sellerReply: { content: String, repliedAt: Date },
    status: { type: String, enum: ["visible", "hidden"], default: "visible" },
  },
  { timestamps: true },
);

// mỗi lần mua chỉ đánh giá 1 lần
schema.index({ userId: 1, productId: 1, subOrderId: 1 }, { unique: true });

const Review = mongoose.model("Review", schema, "reviews");
module.exports = Review;
