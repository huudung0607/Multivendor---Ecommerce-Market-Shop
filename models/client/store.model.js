const mongoose = require("mongoose");
const slug = require("mongoose-slug-updater");

const schema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    name: { type: String, required: true, trim: true, minlength: 3 },
    slug: { type: String, slug: "name", unique: true },
    description: String,
    logo: String,
    banner: String,
    mainCategoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    shipFrom: String,
    contactPhone: String,
    contactEmail: String,
    status: {
      type: String,
      enum: ["pending", "active", "suspended", "closed"],
      default: "pending",
      index: true,
    },
    commissionRate: { type: Number, default: 5 },
    stats: {
      productCount: { type: Number, default: 0 },
      followerCount: { type: Number, default: 0 },
      ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
      ratingCount: { type: Number, default: 0 },
      orderCount: { type: Number, default: 0 },
      totalRevenue: { type: Number, default: 0 },
    },
    bankAccount: {
      bankName: String,
      accountNumber: { type: String, select: false },
      accountHolder: String,
    },
    verifiedAt: Date,
    deleted: { type: Boolean, default: false },
    deletedAt: Date,
  },
  { timestamps: true },
);

schema.plugin(slug);

const Store = mongoose.model("Store", schema, "stores");
module.exports = Store;
