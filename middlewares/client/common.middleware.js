require("dotenv").config();
const jwt = require('jsonwebtoken');
const User = require("../../models/user.model");
const Category = require("../../models/category.model");
const Cart = require("../../models/cart.model");

// Chay cho moi trang client: lay danh muc cho header, va nguoi dung (neu da dang nhap)
// Khong bat buoc dang nhap, trang can dang nhap da co verifyToken rieng
module.exports.common = async(req, res, next) => {
  try{
    res.locals.headerCategories = await Category.find({ active: true, parentId: null }).sort({ position: 1 });
    res.locals.account = null;
    res.locals.cartCount = 0;

    const token = req.cookies.token;
    if(token){
      const decode = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findOne({ _id: decode.id, status: "active", deleted: false }).select("-passwordHash");
      if(user){
        res.locals.account = user;
        const cart = await Cart.findOne({ userId: user.id });
        res.locals.cartCount = cart ? cart.items.length : 0;
      }
    }
  } catch(error){
    // Token sai hoac het han thi coi nhu chua dang nhap
    res.locals.account = null;
  }
  next();
}
