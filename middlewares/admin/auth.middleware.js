require("dotenv").config();
const jwt = require('jsonwebtoken');
const User = require("../../models/user.model");
const pathAdmin = require("../../configs/admin.config");
const sellerApplications = require("../../models/seller-application.model");
// Trang (GET) thi chuyen huong; request tu fetch thi tra JSON de giao dien hien thong bao
const toLogin = (req, res) => {
  if(req.method == "GET") return res.redirect(`/${pathAdmin}/login`);
  res.status(401).json({ code: "error", message: "Phiên đăng nhập đã hết, vui lòng đăng nhập lại" });
}

module.exports.verifyToken = async(req, res, next) => {
  try{
    const token = req.cookies.tokenAdmin;

    if(!token){
      toLogin(req, res);
      return;
    }

    const decode = jwt.verify(token, process.env.JWT_SECRET);
    const {id} = decode;
    // Chi cho admin dang hoat dong vao
    const existAccount = await User.findOne({_id: id, role: "admin", status: "active", deleted: false}).select("-passwordHash");

    if(!existAccount){
      res.clearCookie("tokenAdmin");
      toLogin(req, res);
      return;
    }
    const pendingList = await sellerApplications.countDocuments({status: "pending"});
    
    req.account = existAccount;
    res.locals.account = existAccount;
    res.locals.sellerApplications = pendingList;

    next();
  }
  catch(error){
    console.log(error);
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      res.clearCookie("tokenAdmin");
      return toLogin(req, res);
    }
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ",
    })
  }
}
