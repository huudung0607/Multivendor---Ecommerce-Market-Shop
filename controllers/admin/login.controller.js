const User = require("../../models/user.model");
const bcrypt = require("bcryptjs");
var jwt = require('jsonwebtoken');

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
      password: password,
      role: "admin",
    });

    if(!recordDetail){
      res.json({
        code: "error",
        message: "Tài khoản đăng nhập không tồn tại",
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

module.exports.signUp = async(req, res) => {
  res.render("admin/page/signup.pug", {
    pageTitle: "Đăng Ký",
  })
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

    req.body.role = "admin";
    const newRecord = new User({
      fullName: req.body.fullName || req.body.email.split("@")[0],
      email: req.body.email,
      passwordHash: req.body.password,
      role: "admin",
    });
    await newRecord.save();

    res.json({
      code: "success",
      message: "Tạo tài khoản thành công",
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: "error",
      message: "Lỗi dữ liệu",
    });
  }
}