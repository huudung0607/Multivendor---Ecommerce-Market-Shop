const User = require("../../models/user.model");
var jwt = require('jsonwebtoken');
const otpHelper = require("../../helpers/otp.helper");
const pathAdmin = require("../../configs/admin.config");

module.exports.login = async(req, res) => {
  res.render("admin/page/login.pug", {
    pageTitle: "Đăng Nhập",
  })
}

module.exports.loginPost = async(req, res) => {
  try {
    const email = req.body.email;
    const password = req.body.password;

    const recordDetail = await User.findOne({
      email: email,
      role: "admin",
      deleted: false,
    }).select("+passwordHash");

    if(!recordDetail || !(await recordDetail.comparePassword(password))){
      res.json({
        code: "error",
        message: "Email hoặc mật khẩu không đúng",
      })
      return;
    }

    if(recordDetail.status == "pending"){
      res.json({
        code: "error",
        message: "Tài khoản đang chờ duyệt",
      })
      return;
    }
    if(recordDetail.status == "locked"){
      res.json({
        code: "error",
        message: "Tài khoản đang bị khóa",
      })
      return;
    }

    recordDetail.lastLoginAt = new Date();
    await recordDetail.save();

    var token = jwt.sign(
      {
        id: recordDetail.id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    )

    // Dung cookie rieng cho admin de khong bi trung voi token cua client
    res.cookie("tokenAdmin", token, {
      maxAge: 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: "strict",
    })

    res.json({
      code: "success",
      message: "Đăng nhập thành công",
    })

  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ",
    })
  }
}

module.exports.logOut = async(req, res) => {
  res.clearCookie("tokenAdmin");
  res.redirect(`/${pathAdmin}/login`);
}

module.exports.signUp = async(req, res) => {
  res.render("admin/page/signup.pug", {
    pageTitle: "Đăng Ký",
  })
}

module.exports.signUpSendOtpPost = async(req, res) => {
  try {
    const recordDetail = await User.findOne({
      email: req.body.email,
      deleted: false,
    });
    if(recordDetail){
      res.json({
        code: "error",
        message: "Tài khoản đã được tạo",
      })
      return;
    }

    const result = await otpHelper.sendOtp(req.body.email, "register");
    res.json({
      code: result.ok ? "success" : "error",
      message: result.message,
    })
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Không gửi được mã OTP",
    })
  }
}

module.exports.signUpPost = async(req, res) => {
  try {
    const recordDetail = await User.findOne({
      email: req.body.email,
      deleted: false,
    });
    if(recordDetail){
      res.json({
        code: "error",
        message: "Tài khoản đã được tạo",
      })
      return;
    }

    const checkOtp = await otpHelper.checkOtp(req.body.email, "register", req.body.otp);
    if(!checkOtp.ok){
      res.json({
        code: "error",
        message: checkOtp.message,
      })
      return;
    }

    // Admin dau tien cua he thong la admin cao nhat, nhung admin sau phai cho duyet
    const adminCount = await User.countDocuments({ role: "admin", deleted: false });
    const isFirstAdmin = adminCount == 0;

    const newRecord = new User({
      fullName: req.body.fullName || req.body.email.split("@")[0],
      email: req.body.email,
      passwordHash: req.body.password,
      role: "admin",
      emailVerified: true,
      status: isFirstAdmin ? "active" : "pending",
      isSuperAdmin: isFirstAdmin,
    });
    await newRecord.save();

    res.json({
      code: "success",
      message: isFirstAdmin
        ? "Tạo tài khoản admin cao nhất thành công"
        : "Tạo tài khoản thành công, vui lòng chờ admin cao nhất duyệt",
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Lỗi dữ liệu",
    });
  }
}

module.exports.forgotPassword = async(req, res) => {
  res.render("admin/page/forgot-password.pug", {
    pageTitle: "Quên Mật Khẩu",
  })
}

module.exports.forgotSendOtpPost = async(req, res) => {
  try {
    const recordDetail = await User.findOne({
      email: req.body.email,
      role: "admin",
      deleted: false,
    });
    if(!recordDetail){
      res.json({
        code: "error",
        message: "Email chưa đăng ký tài khoản admin",
      })
      return;
    }

    const result = await otpHelper.sendOtp(req.body.email, "reset");
    res.json({
      code: result.ok ? "success" : "error",
      message: result.message,
    })
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Không gửi được mã OTP",
    })
  }
}

module.exports.resetPasswordPost = async(req, res) => {
  try {
    const recordDetail = await User.findOne({
      email: req.body.email,
      role: "admin",
      deleted: false,
    });
    if(!recordDetail){
      res.json({
        code: "error",
        message: "Email chưa đăng ký tài khoản admin",
      })
      return;
    }

    const checkOtp = await otpHelper.checkOtp(req.body.email, "reset", req.body.otp);
    if(!checkOtp.ok){
      res.json({
        code: "error",
        message: checkOtp.message,
      })
      return;
    }

    // pre save se tu bam mat khau
    recordDetail.passwordHash = req.body.password;
    await recordDetail.save();

    res.json({
      code: "success",
      message: "Đổi mật khẩu thành công",
    })
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ",
    })
  }
}
