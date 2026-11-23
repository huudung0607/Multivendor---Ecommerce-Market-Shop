const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    otp: { type: String, required: true },
    // register: dang ky, reset: quen mat khau
    type: { type: String, enum: ["register", "reset"], required: true },
    // so lan nhap sai
    attempts: { type: Number, default: 0 },
    expireAt: { type: Date, required: true },
  },
  { timestamps: true },
);

schema.index({ email: 1, type: 1 });
// Mongo tu xoa ma OTP khi het han
schema.index({ expireAt: 1 }, { expireAfterSeconds: 0 });

const Otp = mongoose.model("Otp", schema, "otps");
module.exports = Otp;
