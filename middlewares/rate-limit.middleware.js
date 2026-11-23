const rateLimit = require("express-rate-limit");

// Gioi han so lan dang nhap / gui OTP de chong do mat khau
module.exports.loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  handler: (req, res) => {
    res.json({
      code: "error",
      message: "Bạn thao tác quá nhiều lần, vui lòng thử lại sau 15 phút",
    });
  },
});

module.exports.otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  handler: (req, res) => {
    res.json({
      code: "error",
      message: "Bạn gửi mã quá nhiều lần, vui lòng thử lại sau 15 phút",
    });
  },
});
