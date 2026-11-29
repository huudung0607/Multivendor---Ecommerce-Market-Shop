const User = require("../../models/user.model");
var jwt = require('jsonwebtoken');
const otpHelper = require("../../helpers/otp.helper");

const setLoginCookie = (res, id) => {
  var token = jwt.sign(
    {
      id: id,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "2d",
    }
  )

  res.cookie("token", token, {
    maxAge: 2 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    // lax: strict khong gui cookie khi vao web tu trang khac, header hien nhu chua dang nhap
    sameSite: "lax",
  })
}

module.exports.login = async(req, res) => {
  if(res.locals.account) return res.redirect("/");

  res.render("client/page/login.pug", {
    pageTitle: "Đăng nhập",
  })
}

module.exports.loginPOST = async(req, res) =>{
  try{
    const email = req.body.email;
    const password = req.body.password;
    const recordDetail = await User.findOne({
      email: email,
      deleted: false
    }).select("+passwordHash");

    if(!recordDetail || !(await recordDetail.comparePassword(password))){
      res.json({
        code: "error",
        message: "Không tìm thấy người dùng"
      });
      return;
    }
    
    if(recordDetail.status == "locked"){
      res.json({
        code: "error",
        message: "Tài khoản đang bị khóa",
      });
      return;
    }

    recordDetail.lastLoginAt = new Date();
    await recordDetail.save();

    setLoginCookie(res, recordDetail.id);

    res.json({
      code: "success",
      message: "Đăng nhập thành công",
    })
  }
  catch(error){
    console.log(error);
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ",
    })
  }
}

module.exports.registerPOST = async(req, res) =>{
  try{
    const recordDetail = await User.findOne({
      email: req.body.email,
      deleted: false,
    });
    if(recordDetail){
      res.json({
        code: "error",
        message: "Email đã có tài khoản sử dụng",
      });
      return;
    }

    const checkOtp = await otpHelper.checkOtp(req.body.email, "register", req.body.otp);
    if(!checkOtp.ok){
      res.json({
        code: "error",
        message: checkOtp.message,
      });
      return;
    }

    const newRecord = new User({
      fullName: req.body.fullName,
      email: req.body.email,
      passwordHash: req.body.password,
      role: "buyer",
      emailVerified: true,
    });
    await newRecord.save();

    // Dang ky xong tu dang nhap luon
    setLoginCookie(res, newRecord.id);
    
    res.json({
      code: "success",
      message: "Tạo tài khoản thành công",
    })
  } catch(error){
    console.log(error);
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ",
    })
  }
}

module.exports.registerSendOtpPOST = async(req, res) =>{
  try{
    const recordDetail = await User.findOne({
      email: req.body.email,
      deleted: false,
    });
    if(recordDetail){
      res.json({
        code: "error",
        message: "Email đã có tài khoản sử dụng",
      });
      return;
    }

    const result = await otpHelper.sendOtp(req.body.email, "register");
    res.json({
      code: result.ok ? "success" : "error",
      message: result.message,
    })
  } catch(error){
    console.log(error);
    res.json({
      code: "error",
      message: "Không gửi được mã OTP",
    })
  }
}

module.exports.forgotPassword = async(req, res) =>{
  res.render("client/page/forgot-password.pug", {
    pageTitle: "Quên mật khẩu",
  })
}

module.exports.forgotSendOtpPOST = async(req, res) =>{
  try{
    const recordDetail = await User.findOne({
      email: req.body.email,
      deleted: false,
    });
    if(!recordDetail){
      res.json({
        code: "error",
        message: "Email chưa đăng ký tài khoản",
      });
      return;
    }

    const result = await otpHelper.sendOtp(req.body.email, "reset");
    res.json({
      code: result.ok ? "success" : "error",
      message: result.message,
    })
  } catch(error){
    console.log(error);
    res.json({
      code: "error",
      message: "Không gửi được mã OTP",
    })
  }
}

module.exports.resetPasswordPOST = async(req, res) =>{
  try{
    const recordDetail = await User.findOne({
      email: req.body.email,
      deleted: false,
    });
    if(!recordDetail){
      res.json({
        code: "error",
        message: "Email chưa đăng ký tài khoản",
      });
      return;
    }

    const checkOtp = await otpHelper.checkOtp(req.body.email, "reset", req.body.otp);
    if(!checkOtp.ok){
      res.json({
        code: "error",
        message: checkOtp.message,
      });
      return;
    }

    // pre save se tu bam mat khau
    recordDetail.passwordHash = req.body.password;
    await recordDetail.save();

    res.json({
      code: "success",
      message: "Đổi mật khẩu thành công",
    })
  } catch(error){
    console.log(error);
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ",
    })
  }
}
