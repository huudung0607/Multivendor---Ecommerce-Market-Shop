const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    title: String,
    subtitle: String,
    image: String,
    link: String,
    position: { type: String, enum: ["hero", "side"], default: "hero" },
    order: { type: Number, default: 0 },
    startAt: Date,
    endAt: Date,
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const Banner = mongoose.model("Banner", schema, "banners");
module.exports = Banner;
