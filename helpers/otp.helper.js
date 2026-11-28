const crypto = require("crypto");
const Otp = require("../models/otp.model");
const mailHelper = require("./mail.helper");

const OTP_LIFETIME = 5 * 60 * 1000; // 5 phut
const OTP_COOLDOWN = 60 * 1000; // 60 giay moi duoc gui lai
const MAX_ATTEMPTS = 5;

// Tao ma OTP va gui mail, tra ve { ok, message }
module.exports.sendOtp = async(email, type) => {
  email = email.toLowerCase().trim();

  // Chong spam: gui lai qua nhanh
  const oldOtp = await Otp.findOne({ email: email, type: type });
  if(oldOtp && Date.now() - oldOtp.createdAt.getTime() < OTP_COOLDOWN){
    return { ok: false, message: "Vui lòng đợi 60 giây rồi gửi lại mã" };
  }

  const otp = crypto.randomInt(100000, 1000000).toString();

  await Otp.deleteMany({ email: email, type: type });
  await Otp.create({
    email: email,
    otp: otp,
    type: type,
    expireAt: new Date(Date.now() + OTP_LIFETIME),
  });

  const title = type == "register" ? "Xác nhận đăng ký tài khoản" : "Đặt lại mật khẩu";
  try{
    await mailHelper.sendMail(
      email,
      `Sheepop - ${title}`,
      `<p>Mã OTP của bạn là: <b style="font-size:20px">${otp}</b></p>
       <p>Mã có hiệu lực trong 5 phút. Tuyệt đối không chia sẻ mã này cho người khác.</p>`
    );
  } catch(error){
    // Gui mail loi thi xoa ma de khong bi chan 60 giay khi thu lai
    await Otp.deleteMany({ email: email, type: type });
    throw error;
  }

  return { ok: true, message: "Đã gửi mã OTP về email của bạn" };
}

// Kiem tra ma OTP, dung thi xoa luon, tra ve { ok, message }
module.exports.checkOtp = async(email, type, otp) => {
  email = email.toLowerCase().trim();

  const record = await Otp.findOne({ email: email, type: type });
  if(!record){
    return { ok: false, message: "Mã OTP không tồn tại hoặc đã hết hạn" };
  }

  if(record.attempts >= MAX_ATTEMPTS){
    await Otp.deleteOne({ _id: record._id });
    return { ok: false, message: "Bạn nhập sai quá nhiều lần, vui lòng gửi lại mã mới" };
  }

  if(record.otp != otp){
    record.attempts += 1;
    await record.save();
    return { ok: false, message: "Mã OTP không đúng" };
  }

  await Otp.deleteOne({ _id: record._id });
  return { ok: true };
}
