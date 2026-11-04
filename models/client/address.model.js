const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    receiverName: { type: String, required: true, trim: true },
    receiverPhone: { type: String, required: true, trim: true },
    province: String,
    district: String,
    ward: String,
    street: String,
    label: { type: String, enum: ["home", "office", "other"], default: "home" },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true },
);

schema.virtual("fullText").get(function () {
  return [this.street, this.ward, this.district, this.province]
    .filter(Boolean)
    .join(", ");
});

const Address = mongoose.model("Address", schema, "addresses");
module.exports = Address;
