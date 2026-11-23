const Store = require("../../models/store.model");
const User = require("../../models/user.model");
const paginationHelper = require("../../helpers/pagination.helper");

module.exports.stores = async(req, res) => {
  const find = { deleted: false };
  if(req.query.status) find.status = req.query.status;
  if(req.query.keyword){
    find.name = new RegExp(req.query.keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  }

  const total = await Store.countDocuments(find);
  const pagination = paginationHelper(req.query, total);
  const storeList = await Store.find(find)
    .populate("ownerId", "fullName email")
    .sort({ createdAt: -1 })
    .skip(pagination.skip)
    .limit(pagination.limit);

  const count = {
    all: await Store.countDocuments({ deleted: false }),
    active: await Store.countDocuments({ deleted: false, status: "active" }),
    suspended: await Store.countDocuments({ deleted: false, status: "suspended" }),
    closed: await Store.countDocuments({ deleted: false, status: "closed" }),
  };

  const rateResult = await Store.aggregate([
    { $match: { deleted: false } },
    { $group: { _id: null, avg: { $avg: "$commissionRate" } } },
  ]);
  count.avgCommission = rateResult.length ? Math.round(rateResult[0].avg * 10) / 10 : 0;

  res.render("admin/page/stores.pug", {
    pageTitle: "Trang Gian Hàng",
    storeList: storeList,
    count: count,
    pagination: pagination,
    query: req.query,
  })
}

// Tam khoa / mo khoa gian hang (khoa thi san pham cua shop khong hien tren web)
module.exports.changeStatus = async(req, res) => {
  try{
    const status = req.params.status;
    if(!["active", "suspended"].includes(status)){
      res.json({ code: "error", message: "Trạng thái không hợp lệ" });
      return;
    }
    const store = await Store.findOne({ _id: req.params.id, deleted: false });
    if(!store){
      res.json({ code: "error", message: "Không tìm thấy gian hàng" });
      return;
    }
    store.status = status;
    await store.save();

    res.json({ code: "success", message: "Cập nhật gian hàng thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

module.exports.changeCommission = async(req, res) => {
  try{
    const rate = Number(req.body.commissionRate);
    if(isNaN(rate) || rate < 0 || rate > 50){
      res.json({ code: "error", message: "Hoa hồng phải từ 0 đến 50%" });
      return;
    }
    await Store.updateOne({ _id: req.params.id }, { commissionRate: rate });

    res.json({ code: "success", message: "Cập nhật hoa hồng thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}
