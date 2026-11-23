const SubOrder = require("../../models/sub-order.model");
const paginationHelper = require("../../helpers/pagination.helper");

module.exports.orders = async(req, res) => {
  const find = {};
  if(req.query.status) find.status = req.query.status;
  if(req.query.keyword){
    find.subOrderCode = new RegExp(req.query.keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  }

  const total = await SubOrder.countDocuments(find);
  const pagination = paginationHelper(req.query, total);
  const subOrderList = await SubOrder.find(find)
    .populate("userId", "fullName")
    .populate("storeId", "name")
    .populate("orderId", "paymentMethod paymentStatus")
    .sort({ createdAt: -1 })
    .skip(pagination.skip)
    .limit(pagination.limit);

  const count = {
    all: await SubOrder.countDocuments({}),
    pending: await SubOrder.countDocuments({ status: "pending" }),
    shipping: await SubOrder.countDocuments({ status: "shipping" }),
    completed: await SubOrder.countDocuments({ status: "completed" }),
    cancelled: await SubOrder.countDocuments({ status: "cancelled" }),
  };

  res.render("admin/page/orders.pug", {
    pageTitle: "Trang Đặt Hàng",
    subOrderList: subOrderList,
    count: count,
    pagination: pagination,
    query: req.query,
  })
}
