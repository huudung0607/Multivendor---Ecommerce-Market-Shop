const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    periodFrom: Date,
    periodTo: Date,
    subOrderIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "SubOrder" }],
    grossAmount: { type: Number, default: 0 },
    commissionAmount: { type: Number, default: 0 },
    netAmount: { type: Number, default: 0 },
    status: { type: String, enum: ["pending", "processing", "paid", "failed"], default: "pending" },
    // snapshot tài khoản nhận tiền
    bankAccount: { bankName: String, accountNumber: String, accountHolder: String },
    paidAt: Date,
    note: String,
  },
  { timestamps: true }
);

const Payout = mongoose.model('Payout', schema, 'payouts');
module.exports = Payout;
