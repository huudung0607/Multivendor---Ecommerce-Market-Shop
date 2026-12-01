const Product = require("../../models/product.model");
const Category = require("../../models/category.model");
const Store = require("../../models/store.model");
const paginationHelper = require("../../helpers/pagination.helper");
const storeHelper = require("../../helpers/store.helper");

module.exports.productsList = async(req, res) => {
  const find = { status: "active", deleted: false, storeId: { $in: await storeHelper.getActiveStoreIds() } };

  // Loc theo danh muc (gom ca danh muc con)
  let currentCategory = null;
  if(req.query.cat){
    currentCategory = await Category.findOne({ slug: req.query.cat });
    if(currentCategory){
      const childList = await Category.find({ parentId: currentCategory.id });
      find.categoryId = { $in: [currentCategory.id, ...childList.map((item) => item.id)] };
    }
  }

  const keyword = (req.query.keyword || "").trim();
  if(keyword){
    // Tim theo ten san pham, thuong hieu hoac ten gian hang
    const regex = new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const matchedStores = await Store.find({ name: regex }).select("_id");
    find.$or = [{ name: regex }, { brand: regex }, { storeId: { $in: matchedStores.map((item) => item._id) } }];
  }
  if(req.query.store){
    // Chi giu lai gian hang duoc chon neu no dang hoat dong
    find.storeId = { $in: find.storeId.$in.filter((id) => id == req.query.store) };
  }
  if(req.query.min || req.query.max){
    find.price = {};
    if(req.query.min) find.price.$gte = Number(req.query.min);
    if(req.query.max) find.price.$lte = Number(req.query.max);
  }
  if(Number(req.query.rating) > 0){
    find.ratingAvg = { $gte: Number(req.query.rating) };
  }
  if(req.query.sale == "1"){
    find.discountPercent = { $gt: 0 };
  }

  const sortMap = {
    popular: { sold: -1 },
    newest: { createdAt: -1 },
    "price-asc": { price: 1 },
    "price-desc": { price: -1 },
    discount: { discountPercent: -1 },
  };

  const total = await Product.countDocuments(find);
  const pagination = paginationHelper(req.query, total, 12);
  const productList = await Product.find(find)
    .populate("storeId", "name slug")
    .sort(sortMap[req.query.sort] || { createdAt: -1 })
    .skip(pagination.skip)
    .limit(pagination.limit);

  const storeList = await Store.find({ status: "active", deleted: false }).sort({ name: 1 }).limit(10);

  // Chuoi query de giu bo loc khi chuyen trang
  const params = new URLSearchParams();
  Object.keys(req.query).forEach((key) => {
    if(key != "page" && req.query[key]) params.append(key, req.query[key]);
  });

  res.render("client/page/products-list.pug", {
    pageTitle: currentCategory ? currentCategory.name : "Danh sách sản phẩm",
    productList: productList,
    storeList: storeList,
    currentCategory: currentCategory,
    pagination: pagination,
    query: req.query,
    queryString: params.toString(),
  })
}
