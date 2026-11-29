require("dotenv").config();
const jwt = require('jsonwebtoken');
const User = require("../../models/user.model");

// Trang (GET) thi chuyen huong; request tu fetch thi tra JSON de giao dien hien thong bao
const toLogin = (req, res) => {
  if(req.method == "GET") return res.redirect("/login");
  res.status(401).json({ code: "error", message: "Phiên đăng nhập đã hết, vui lòng đăng nhập lại" });
}

module.exports.verifyToken = async(req, res, next) => {
  try{
    const token = req.cookies.token;

    if(!token){
      toLogin(req, res);
      return;
    }

    const decode = jwt.verify(token, process.env.JWT_SECRET);
    const {id} = decode;
    const existAccount = await User.findOne({_id: id, status: "active", deleted: false}).select("-passwordHash");

    if(!existAccount){
      res.clearCookie("token");
      toLogin(req, res);
      return;
    }

    req.account = existAccount;
    res.locals.account = existAccount;

    next();
  }
  catch(error){
    console.log(error);
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      res.clearCookie("token");
      return toLogin(req, res);
    }
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ",
    })
  }
}

// Chi cho nguoi ban (da duoc admin duyet) vao
module.exports.requireSeller = (req, res, next) => {
  if(req.account.role != "seller" || !req.account.storeId){
    res.redirect("/seller-register");
    return;
  }
  next();
}
