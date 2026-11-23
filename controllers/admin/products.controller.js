const Product = require("../../models/product.model");
const Category = require("../../models/category.model");
const Store = require("../../models/store.model");
const paginationHelper = require("../../helpers/pagination.helper");

module.exports.products = async(req, res) => {
  const find = { deleted: false };
  if(req.query.status) find.status = req.query.status;
  if(req.query.categoryId) find.categoryId = req.query.categoryId;
  if(req.query.keyword){
    find.name = new RegExp(req.query.keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  }

  const total = await Product.countDocuments(find);
  const pagination = paginationHelper(req.query, total);
  const productList = await Product.find(find)
    .populate("storeId", "name")
    .populate("categoryId", "name")
    .sort({ createdAt: -1 })
    .skip(pagination.skip)
    .limit(pagination.limit);

  const count = {
    all: await Product.countDocuments({ deleted: false }),
    pending: await Product.countDocuments({ deleted: false, status: "pending" }),
    active: await Product.countDocuments({ deleted: false, status: "active" }),
    hidden: await Product.countDocuments({ deleted: false, status: "hidden" }),
    banned: await Product.countDocuments({ deleted: false, status: "banned" }),
  };

  const categoryList = await Category.find({}).sort({ position: 1 });

  res.render("admin/page/products.pug", {
    pageTitle: "Trang Sản Phẩm",
    productList: productList,
    categoryList: categoryList,
    count: count,
    pagination: pagination,
    query: req.query,
  })
}

// Admin duyet (active), an (hidden) hoac danh dau vi pham (banned)
module.exports.changeStatus = async(req, res) => {
  try{
    const status = req.params.status;
    if(!["active", "hidden", "banned"].includes(status)){
      res.json({ code: "error", message: "Trạng thái không hợp lệ" });
      return;
    }

    const product = await Product.findOne({ _id: req.params.id, deleted: false });
    if(!product){
      res.json({ code: "error", message: "Không tìm thấy sản phẩm" });
      return;
    }

    product.status = status;
    product.rejectReason = status == "banned" ? (req.body.reason || "Vi phạm chính sách") : undefined;
    await product.save();

    // Cap nhat so san pham dang ban cua shop
    const productCount = await Product.countDocuments({ storeId: product.storeId, status: "active", deleted: false });
    await Store.updateOne({ _id: product.storeId }, { "stats.productCount": productCount });

    res.json({ code: "success", message: "Cập nhật sản phẩm thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}

module.exports.delete = async(req, res) => {
  try{
    const product = await Product.findOne({ _id: req.params.id, deleted: false });
    if(!product){
      res.json({ code: "error", message: "Không tìm thấy sản phẩm" });
      return;
    }
    product.deleted = true;
    product.deletedAt = new Date();
    await product.save();

    const productCount = await Product.countDocuments({ storeId: product.storeId, status: "active", deleted: false });
    await Store.updateOne({ _id: product.storeId }, { "stats.productCount": productCount });

    res.json({ code: "success", message: "Xóa sản phẩm thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}
