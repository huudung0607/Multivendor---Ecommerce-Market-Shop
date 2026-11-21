const User = require("../../models/user.model");
var jwt = require('jsonwebtoken');

module.exports.login = async(req, res) => {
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
    
    var token = jwt.sign(
      {
        id: recordDetail.id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "2d",
      }
    )

    res.cookie("token", token, {
      maxAge: 2 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: "strict",
    })
    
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

    req.body.role = "buyer";
    req.body.passwordHash = req.body.password;
    const newRecord = new User({
      fullName: req.body.fullName,
      email: req.body.email,
      passwordHash: req.body.password,
      role: "buyer",
    });
    await newRecord.save();
    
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