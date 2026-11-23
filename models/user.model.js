const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const schema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, minlength: 2 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, unique: true, sparse: true, trim: true },
    passwordHash: { type: String, select: false },
    avatar: String,
    gender: { type: String, enum: ["male", "female", "other"] },
    dateOfBirth: Date,
    role: {
      type: String,
      enum: ["guest", "buyer", "seller", "admin"],
      default: "buyer",
    },
    // Admin cao nhat: duoc duyet admin moi
    isSuperAdmin: { type: Boolean, default: false },
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: "Store" },
    status: {
      type: String,
      enum: ["active", "locked", "pending"],
      default: "active",
    },
    emailVerified: { type: Boolean, default: false },
    emailVerifyToken: String,
    resetPasswordToken: String,
    resetPasswordExpires: Date,
    lastLoginAt: Date,
    deleted: { type: Boolean, default: false },
    deletedAt: Date,
  },
  { timestamps: true },
);

schema.index({ role: 1 });

// Băm mật khẩu khi passwordHash thay đổi
schema.pre("save", async function () {
  if (this.isModified("passwordHash") && this.passwordHash) {
    this.passwordHash = await bcrypt.hash(this.passwordHash, 10);
  }
});

schema.methods.comparePassword = function (password) {
  return bcrypt.compare(password, this.passwordHash);
};

schema.methods.softDelete = function () {
  this.deleted = true;
  this.deletedAt = new Date();
  return this.save();
};

const User = mongoose.model("User", schema, "users");
module.exports = User;