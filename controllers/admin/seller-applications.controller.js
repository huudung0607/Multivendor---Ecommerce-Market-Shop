const SellerApplication = require("../../models/seller-application.model");
const Store = require("../../models/store.model");
const User = require("../../models/user.model");
const Category = require("../../models/category.model");
const paginationHelper = require("../../helpers/pagination.helper");

module.exports.sellerApplications = async(req, res) => {
  const status = ["pending", "approved", "rejected"].includes(req.query.status) ? req.query.status : "pending";
  const find = { status: status };

  const total = await SellerApplication.countDocuments(find);
  const pagination = paginationHelper(req.query, total);
  // Chi lay CCCD khi admin xem ho so
  const applicationList = await SellerApplication.find(find)
    .select("+idNumber +idImages")
    .populate("userId", "fullName email")
    .sort({ createdAt: -1 })
    .skip(pagination.skip)
    .limit(pagination.limit);

  const count = {
    pending: await SellerApplication.countDocuments({ status: "pending" }),
    approved: await SellerApplication.countDocuments({ status: "approved" }),
    rejected: await SellerApplication.countDocuments({ status: "rejected" }),
  };

  res.render("admin/page/seller-applications.pug", {
    pageTitle: "Trang Người Bán",
    applicationList: applicationList,
    count: count,
    status: status,
    pagination: pagination,
  })
}

module.exports.approve = async(req, res) => {
  try{
    const application = await SellerApplication.findOne({ _id: req.params.id, status: "pending" });
    if(!application){
      res.json({ code: "error", message: "Không tìm thấy hồ sơ chờ duyệt" });
      return;
    }

    const existStore = await Store.findOne({ ownerId: application.userId });
    if(existStore){
      res.json({ code: "error", message: "Người dùng này đã có gian hàng" });
      return;
    }

    // Thu ghep nganh hang cua ho so voi danh muc co san
    const category = await Category.findOne({ name: application.shopCategory });

    const store = await Store.create({
      ownerId: application.userId,
      name: application.shopName,
      description: application.shopDesc,
      mainCategoryId: category ? category.id : undefined,
      shipFrom: application.shopCity,
      contactPhone: application.phone,
      status: "active",
      verifiedAt: new Date(),
    });

    await User.updateOne({ _id: application.userId }, { role: "seller", storeId: store.id });

    application.status = "approved";
    application.reviewedBy = req.account.id;
    application.reviewedAt = new Date();
    await application.save();

    res.json({ code: "success", message: "Duyệt hồ sơ thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

module.exports.reject = async(req, res) => {
  try{
    if(!req.body.reason){
      res.json({ code: "error", message: "Vui lòng nhập lý do từ chối" });
      return;
    }

    const application = await SellerApplication.findOne({ _id: req.params.id, status: "pending" });
    if(!application){
      res.json({ code: "error", message: "Không tìm thấy hồ sơ chờ duyệt" });
      return;
    }

    application.status = "rejected";
    application.rejectReason = req.body.reason;
    application.reviewedBy = req.account.id;
    application.reviewedAt = new Date();
    await application.save();

    res.json({ code: "success", message: "Đã từ chối hồ sơ" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}
