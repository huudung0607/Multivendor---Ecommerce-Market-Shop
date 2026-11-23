const Voucher = require("../models/voucher.model");
const VoucherUsage = require("../models/voucher-usage.model");

// Kiem tra ma giam gia toan san, tra ve { ok, message, voucher, discount, shipDiscount }
module.exports.applyVoucher = async(code, userId, subtotal, shippingFee) => {
  if(!code){
    return { ok: true, discount: 0, shipDiscount: 0 };
  }

  const voucher = await Voucher.findOne({ code: code.trim().toUpperCase(), scope: "platform" });
  if(!voucher || !voucher.isAvailable){
    return { ok: false, message: "Mã giảm giá không tồn tại hoặc đã hết hạn" };
  }
  if(subtotal < voucher.minOrderValue){
    return { ok: false, message: `Đơn hàng cần tối thiểu ${voucher.minOrderValue.toLocaleString("vi-VN")}đ để dùng mã này` };
  }

  const usedCount = await VoucherUsage.countDocuments({ voucherId: voucher.id, userId: userId });
  if(usedCount >= voucher.perUserLimit){
    return { ok: false, message: "Bạn đã dùng hết lượt của mã này" };
  }

  let discount = 0;
  let shipDiscount = 0;
  if(voucher.type == "free_ship"){
    shipDiscount = voucher.value > 0 ? Math.min(voucher.value, shippingFee) : shippingFee;
  } else {
    discount = voucher.calcDiscount(subtotal);
  }

  return { ok: true, voucher: voucher, discount: discount, shipDiscount: shipDiscount };
}
