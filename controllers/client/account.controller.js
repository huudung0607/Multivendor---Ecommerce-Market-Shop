const User = require("../../models/user.model");
const Order = require("../../models/order.model");
const SubOrder = require("../../models/sub-order.model");
const Product = require("../../models/product.model");
const Store = require("../../models/store.model");
const Payment = require("../../models/payment.model");
const Voucher = require("../../models/voucher.model");
const Review = require("../../models/review.model");
const ratingHelper = require("../../helpers/rating.helper");

module.exports.account = async(req, res) => {
  const orderList = await Order.find({ userId: req.account.id })
    .populate({ path: "subOrderIds", populate: { path: "storeId", select: "name slug" } })
    .sort({ createdAt: -1 })
    .limit(30);

  const now = new Date();
  const voucherList = await Voucher.find({
    scope: "platform",
    active: true,
    $or: [{ endAt: null }, { endAt: { $gte: now } }],
  }).limit(10);

  // Cac san pham da danh gia (key = idDonCon_idSanPham) de an nut Danh gia
  const reviewList = await Review.find({ userId: req.account.id }).select("subOrderId productId");
  const reviewed = {};
  reviewList.forEach((item) => {
    reviewed[`${item.subOrderId}_${item.productId}`] = true;
  });

  res.render('client/page/account.pug', {
    pageTitle: "Tài Khoản",
    reviewed: reviewed,
    orderList: orderList,
    voucherList: voucherList,
  })
}

module.exports.profilePATCH = async(req, res) => {
  try{
    const { fullName, phone, gender } = req.body;
    if(!fullName || fullName.trim().length < 2){
      res.json({ code: "error", message: "Họ tên cần ít nhất 2 ký tự" });
      return;
    }
    if(phone && !/^(0|\+84)\d{9}$/.test(phone)){
      res.json({ code: "error", message: "Số điện thoại không hợp lệ" });
      return;
    }
    if(phone){
      const exist = await User.findOne({ phone: phone, _id: { $ne: req.account.id } });
      if(exist){
        res.json({ code: "error", message: "Số điện thoại đã được dùng" });
        return;
      }
    }

    const data = { fullName: fullName.trim() };
    if(phone) data.phone = phone;
    if(["male", "female", "other"].includes(gender)) data.gender = gender;
    await User.updateOne({ _id: req.account.id }, data);

    res.json({ code: "success", message: "Cập nhật hồ sơ thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

module.exports.avatarPOST = async(req, res) => {
  try{
    if(!req.body.avatar){
      res.json({
        code: "error",
        message: "Vui lòng chọn ảnh",
      })
      return;
    }

    await User.updateOne({ _id: req.account.id }, { avatar: req.body.avatar });

    res.json({
      code: "success",
      message: "Cập nhật ảnh đại diện thành công",
      avatar: req.body.avatar,
    })
  } catch(error){
    console.log(error);
    res.json({
      code: "error",
      message: "Dữ liệu không hợp lệ",
    })
  }
}

module.exports.changePasswordPOST = async(req, res) => {
  try{
    const { oldPassword, password } = req.body;
    // Cung quy tac mat khau voi luc dang ky
    const strong = password && password.length >= 8 && /[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password) && /[^a-zA-Z0-9\s]/.test(password);
    if(!strong){
      res.json({ code: "error", message: "Mật khẩu mới cần ít nhất 8 ký tự gồm chữ hoa, chữ thường, số và ký tự đặc biệt" });
      return;
    }

    const user = await User.findById(req.account.id).select("+passwordHash");
    if(!oldPassword || !(await user.comparePassword(oldPassword))){
      res.json({ code: "error", message: "Mật khẩu hiện tại không đúng" });
      return;
    }

    user.passwordHash = password;
    await user.save();

    res.json({ code: "success", message: "Đổi mật khẩu thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

// Nguoi mua huy don con khi shop chua xac nhan (don da tra tien online thi chua ho tro hoan tien)
module.exports.cancelSubOrder = async(req, res) => {
  try{
    const subOrder = await SubOrder.findOne({ _id: req.params.id, userId: req.account.id });
    if(!subOrder || subOrder.status != "pending"){
      res.json({ code: "error", message: "Không thể hủy đơn hàng này" });
      return;
    }

    const order = await Order.findById(subOrder.orderId);
    if(order.paymentStatus == "paid"){
      res.json({ code: "error", message: "Đơn đã thanh toán online, vui lòng liên hệ hỗ trợ để hủy và hoàn tiền" });
      return;
    }

    subOrder.status = "cancelled";
    subOrder.cancelledAt = new Date();
    subOrder.cancelledBy = "buyer";
    subOrder.cancelReason = "Người mua hủy đơn";
    subOrder.statusHistory.push({ status: "cancelled", by: "buyer", at: new Date() });
    await subOrder.save();

    for (const item of subOrder.items) {
      const update = { $inc: { stock: item.quantity, sold: -item.quantity } };
      const filter = { _id: item.productId };
      if(item.variantId){
        filter["variants._id"] = item.variantId;
        update.$inc["variants.$.stock"] = item.quantity;
      }
      await Product.updateOne(filter, update);
    }

    // Tat ca don con deu huy thi huy luon don tong
    const remain = await SubOrder.countDocuments({ orderId: order.id, status: { $ne: "cancelled" } });
    if(remain == 0){
      order.status = "cancelled";
      await order.save();
    }

    res.json({ code: "success", message: "Đã hủy đơn hàng" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

// Nguoi mua xac nhan da nhan hang: delivered -> completed, cong doanh thu cho shop
module.exports.confirmSubOrder = async(req, res) => {
  try{
    const subOrder = await SubOrder.findOne({ _id: req.params.id, userId: req.account.id });
    if(!subOrder || subOrder.status != "delivered"){
      res.json({ code: "error", message: "Không thể xác nhận đơn hàng này" });
      return;
    }

    subOrder.status = "completed";
    subOrder.completedAt = new Date();
    subOrder.statusHistory.push({ status: "completed", by: "buyer", at: new Date() });
    await subOrder.save();

    await Store.updateOne(
      { _id: subOrder.storeId },
      { $inc: { "stats.orderCount": 1, "stats.totalRevenue": subOrder.sellerRevenue } }
    );

    // Tat ca don con xong thi don tong hoan thanh (COD coi nhu da thu tien)
    const remain = await SubOrder.countDocuments({ orderId: subOrder.orderId, status: { $nin: ["completed", "cancelled"] } });
    if(remain == 0){
      const order = await Order.findById(subOrder.orderId);
      order.status = "completed";
      if(order.paymentStatus == "unpaid" && order.paymentMethod == "cod"){
        order.paymentStatus = "paid";
        order.paidAt = new Date();
        // Thu tien mat xong thi ghi nhan luon giao dich COD
        await Payment.updateOne({ orderId: order.id, method: "cod" }, { status: "success", paidAt: new Date() });
      }
      await order.save();
    }

    res.json({ code: "success", message: "Cảm ơn bạn đã xác nhận" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

// Danh gia san pham sau khi don con da hoan thanh, moi san pham trong moi don chi danh gia 1 lan
module.exports.reviewPOST = async(req, res) => {
  try{
    const rating = Number(req.body.rating);
    if(!rating || rating < 1 || rating > 5){
      res.json({ code: "error", message: "Vui lòng chọn số sao từ 1 đến 5" });
      return;
    }

    const subOrder = await SubOrder.findOne({ _id: req.body.subOrderId, userId: req.account.id });
    if(!subOrder || subOrder.status != "completed"){
      res.json({ code: "error", message: "Chỉ đánh giá được đơn hàng đã hoàn thành" });
      return;
    }
    const item = subOrder.items.find((x) => x.productId.equals(req.body.productId));
    if(!item){
      res.json({ code: "error", message: "Sản phẩm không thuộc đơn hàng này" });
      return;
    }

    await Review.create({
      productId: item.productId,
      storeId: subOrder.storeId,
      userId: req.account.id,
      subOrderId: subOrder.id,
      rating: rating,
      comment: (req.body.comment || "").trim(),
      images: req.body.images || [],
    });
    await ratingHelper.updateRating(item.productId, subOrder.storeId);

    res.json({ code: "success", message: "Cảm ơn bạn đã đánh giá" });
  } catch(error){
    console.log(error);
    // Loi trung khoa unique = da danh gia roi
    if(error.code == 11000){
      res.json({ code: "error", message: "Bạn đã đánh giá sản phẩm này rồi" });
      return;
    }
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

module.exports.logOut = async(req, res) =>{
  res.clearCookie("token");
  res.json({
    code: "success",
    message: "Đăng xuất thành công",
  })
}
