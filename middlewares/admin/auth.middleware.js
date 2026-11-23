require("dotenv").config();
const jwt = require('jsonwebtoken');
const User = require("../../models/user.model");
const pathAdmin = require("../../configs/admin.config");
const sellerApplications = require("../../models/seller-application.model");
module.exports.verifyToken = async(req, res, next) => {
  try{
    const token = req.cookies.tokenAdmin;

    if(!token){
      res.redirect(`/${pathAdmin}/login`);
      return;
    }

    const decode = jwt.verify(token, process.env.JWT_SECRET);
    const {id} = decode;
    // Chi cho admin dang hoat dong vao
    const existAccount = await User.findOne({_id: id, role: "admin", status: "active", deleted: false}).select("-passwordHash");

    if(!existAccount){
      res.clearCookie("tokenAdmin");
      res.redirect(`/${pathAdmin}/login`);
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
      return res.redirect(`/${pathAdmin}/login`);
    }
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ",
    })
  }
}
