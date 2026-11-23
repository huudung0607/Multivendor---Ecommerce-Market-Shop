const Banner = require("../../models/banner.model");
const Category = require("../../models/category.model");
const Product = require("../../models/product.model");
const Store = require("../../models/store.model");

const storeHelper = require("../../helpers/store.helper");

module.exports.home = async(req, res) =>{
  const productFind = { status: "active", deleted: false, storeId: { $in: await storeHelper.getActiveStoreIds() } };

  const bannerList = await Banner.find({ active: true }).sort({ order: 1 });
  const categoryList = await Category.find({ active: true, parentId: null }).sort({ position: 1 });

  const saleList = await Product.find({ ...productFind, discountPercent: { $gt: 0 } })
    .populate("storeId", "name slug")
    .sort({ discountPercent: -1 })
    .limit(8);

  // Tab goi y: hot / new / deal
  const tab = req.query.tab;
  const sortMap = { hot: { sold: -1 }, new: { createdAt: -1 }, deal: { discountPercent: -1 } };
  const feedList = await Product.find(productFind)
    .populate("storeId", "name slug")
    .sort(sortMap[tab] || { createdAt: -1 })
    .limit(12);

  // Gian hang noi bat kem 3 san pham moi nhat
  const storeList = await Store.find({ status: "active", deleted: false })
    .sort({ "stats.followerCount": -1, createdAt: -1 })
    .limit(4);
  const storeProducts = {};
  for (const store of storeList) {
    storeProducts[store.id] = await Product.find({ ...productFind, storeId: store.id })
      .sort({ createdAt: -1 })
      .limit(3);
  }

  res.render("client/page/home.pug", {
    pageTitle: "Trang chủ",
    bannerList: bannerList,
    categoryList: categoryList,
    saleList: saleList,
    feedList: feedList,
    storeList: storeList,
    storeProducts: storeProducts,
    tab: tab || "all",
  });
}
