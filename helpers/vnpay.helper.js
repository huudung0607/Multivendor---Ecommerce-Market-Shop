const crypto = require("crypto");
const moment = require("moment");

// Chuoi ky cua VNPay 2.1.0: tham so xep theo ten, ma hoa kieu form (dau cach thanh +)
const toQuery = (params) => {
  const search = new URLSearchParams();
  Object.keys(params).sort().forEach((key) => search.append(key, params[key]));
  return search.toString();
}

const sign = (query) => {
  return crypto.createHmac("sha512", process.env.VNPAY_SECRET).update(query).digest("hex");
}

// Tao link thanh toan VNPay Sandbox
module.exports.createUrl = ({ txnRef, amount, orderInfo, ip, returnUrl }) => {
  const query = toQuery({
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: process.env.VNPAY_TMN_CODE,
    vnp_Locale: "vn",
    vnp_CurrCode: "VND",
    vnp_TxnRef: txnRef,
    vnp_OrderInfo: orderInfo,
    vnp_OrderType: "other",
    vnp_Amount: amount * 100,
    vnp_ReturnUrl: returnUrl,
    vnp_IpAddr: ip,
    vnp_CreateDate: moment().utcOffset("+07:00").format("YYYYMMDDHHmmss"),
  });
  return `${process.env.VNPAY_URL}?${query}&vnp_SecureHash=${sign(query)}`;
}

// Kiem tra chu ky cua du lieu VNPay gui ve
module.exports.verify = (params) => {
  const { vnp_SecureHash, vnp_SecureHashType, ...data } = params;
  const expected = Buffer.from(sign(toQuery(data)));
  const received = Buffer.from(String(vnp_SecureHash || ""));
  return received.length == expected.length && crypto.timingSafeEqual(received, expected);
}
