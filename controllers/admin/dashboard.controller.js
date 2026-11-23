const User = require("../../models/user.model");
const Store = require("../../models/store.model");
const Order = require("../../models/order.model");
const SubOrder = require("../../models/sub-order.model");
const Product = require("../../models/product.model");
const SellerApplication = require("../../models/seller-application.model");
const Category = require("../../models/category.model");
const moment = require("moment");

module.exports.dashboard = async(req, res) => {
  // Doanh thu (GMV) = tong tien cac don khong bi huy
  const gmvResult = await Order.aggregate([
    { $match: { status: { $ne: "cancelled" } } },
    { $group: { _id: null, total: { $sum: "$totalAmount" } } },
  ]);

  const stat = {
    gmv: gmvResult.length > 0 ? gmvResult[0].total : 0,
    orderCount: await Order.countDocuments({}),
    activeStore: await Store.countDocuments({ status: "active", deleted: false }),
    userCount: await User.countDocuments({ deleted: false }),
    pendingApp: await SellerApplication.countDocuments({ status: "pending" }),
    pendingProduct: await Product.countDocuments({ status: "pending", deleted: false }),
    pendingAdmin: await User.countDocuments({ role: "admin", status: "pending", deleted: false }),
  };

  // 12 thang gan nhat: doanh thu va so don theo thang
  const start = moment().startOf("month").subtract(11, "months").toDate();
  const monthList = await Order.aggregate([
    { $match: { createdAt: { $gte: start }, status: { $ne: "cancelled" } } },
    {
      $group: {
        _id: { y: { $year: "$createdAt" }, m: { $month: "$createdAt" } },
        revenue: { $sum: "$totalAmount" },
        orders: { $sum: 1 },
      },
    },
  ]);
  const labels = [];
  const revenue = [];
  const orders = [];
  for (let i = 0; i < 12; i++) {
    const month = moment(start).add(i, "months");
    const found = monthList.find((item) => item._id.y == month.year() && item._id.m == month.month() + 1);
    labels.push("T" + (month.month() + 1));
    revenue.push(found ? found.revenue : 0);
    orders.push(found ? found.orders : 0);
  }

  // Top gian hang theo doanh thu cac don da hoan thanh
  const topList = await SubOrder.aggregate([
    { $match: { status: "completed" } },
    { $group: { _id: "$storeId", revenue: { $sum: "$subtotal" } } },
    { $sort: { revenue: -1 } },
    { $limit: 5 },
  ]);
  const storeList = await Store.find({ _id: { $in: topList.map((item) => item._id) } }).select("name");
  const topStore = topList.map((item) => {
    const store = storeList.find((s) => s.id == item._id);
    return { name: store ? store.name : "—", revenue: item.revenue };
  });

  // Ty trong doanh thu theo danh muc goc (dua tren san pham trong don con hoan thanh)
  const itemList = await SubOrder.aggregate([
    { $match: { status: { $ne: "cancelled" } } },
    { $unwind: "$items" },
    { $group: { _id: "$items.productId", total: { $sum: "$items.lineTotal" } } },
  ]);
  const productList = await Product.find({ _id: { $in: itemList.map((item) => item._id) } }).select("categoryId");
  const categoryList = await Category.find({});
  const rootOf = (categoryId) => {
    const cat = categoryList.find((c) => c.id == categoryId);
    return cat && cat.parentId ? categoryList.find((c) => c.id == cat.parentId) || cat : cat;
  };
  const categoryTotal = {};
  itemList.forEach((item) => {
    const product = productList.find((p) => p.id == item._id);
    const root = product ? rootOf(product.categoryId) : null;
    const name = root ? root.name : "Khác";
    categoryTotal[name] = (categoryTotal[name] || 0) + item.total;
  });

  const latestOrderList = await SubOrder.find({})
    .populate("userId", "fullName")
    .populate("storeId", "name")
    .sort({ createdAt: -1 })
    .limit(5);

  res.render("admin/page/dashboard.pug", {
    pageTitle: "Trang Tổng Quan",
    stat: stat,
    topStore: topStore,
    latestOrderList: latestOrderList,
    chartData: {
      labels: labels,
      revenue: revenue,
      orders: orders,
      categoryLabels: Object.keys(categoryTotal),
      categoryValues: Object.values(categoryTotal),
    },
  })
}
