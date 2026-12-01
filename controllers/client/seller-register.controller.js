const SellerApplication = require("../../models/seller-application.model");
const City = require("../../models/city.model");

module.exports.sellerRegister = async(req, res) => {
  // Da la nguoi ban thi vao thang kenh nguoi ban
  if(req.account.role == "seller" && req.account.storeId){
    res.redirect("/seller-dashboard");
    return;
  }

  // Lay ho so moi nhat de hien trang thai
  const application = await SellerApplication.findOne({ userId: req.account.id }).sort({ createdAt: -1 });

  res.render("client/page/seller-register.pug", {
    pageTitle: "Đăng ký gian hàng",
    application: application,
    cityList: await City.find().sort({ name: 1 }).collation({ locale: "vi" }),
  })
}

module.exports.sellerRegisterPOST = async(req, res) => {
  try{
    if(req.account.role == "seller" && req.account.storeId){
      res.json({ code: "error", message: "Bạn đã có gian hàng" });
      return;
    }
    if(req.account.role == "admin"){
      res.json({ code: "error", message: "Tài khoản admin không thể đăng ký gian hàng" });
      return;
    }

    const pending = await SellerApplication.findOne({ userId: req.account.id, status: "pending" });
    if(pending){
      res.json({ code: "error", message: "Hồ sơ của bạn đang chờ duyệt" });
      return;
    }

    const { shopName, shopCategory, shopCity, shopDesc, owner, phone, idNumber, agree } = req.body;

    if(!shopName || shopName.trim().length < 3){
      res.json({ code: "error", message: "Tên gian hàng cần ít nhất 3 ký tự" });
      return;
    }
    if(!shopCategory || !shopCity){
      res.json({ code: "error", message: "Vui lòng chọn ngành hàng và nơi gửi hàng" });
      return;
    }
    if(!owner || owner.trim().length < 2){
      res.json({ code: "error", message: "Vui lòng nhập họ tên chủ gian hàng" });
      return;
    }
    if(!/^(0|\+84)\d{9}$/.test(phone || "")){
      res.json({ code: "error", message: "Số điện thoại không hợp lệ" });
      return;
    }
    if(!/^\d{12}$/.test(idNumber || "")){
      res.json({ code: "error", message: "CCCD gồm đúng 12 chữ số" });
      return;
    }
    if(!req.body.idImages || req.body.idImages.length == 0){
      res.json({ code: "error", message: "Vui lòng tải ảnh CCCD" });
      return;
    }
    if(!agree){
      res.json({ code: "error", message: "Bạn cần đồng ý chính sách người bán" });
      return;
    }

    await SellerApplication.create({
      userId: req.account.id,
      shopName: shopName.trim(),
      shopCategory: shopCategory,
      shopCity: shopCity,
      shopDesc: shopDesc,
      ownerName: owner.trim(),
      phone: phone,
      idNumber: idNumber,
      idImages: req.body.idImages,
      agreedPolicyAt: new Date(),
    });

    res.json({
      code: "success",
      message: "Gửi hồ sơ thành công, vui lòng chờ admin duyệt",
    })
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}
