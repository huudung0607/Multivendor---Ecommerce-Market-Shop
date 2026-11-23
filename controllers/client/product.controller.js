const Product = require("../../models/product.model");
const Review = require("../../models/review.model");
const Store = require("../../models/store.model");

module.exports.product = async(req, res) => {
  const product = await Product.findOneAndUpdate(
    { slug: req.params.slug, status: "active", deleted: false },
    { $inc: { viewCount: 1 } },
    { returnDocument: "after" }
  )
    .populate("storeId")
    .populate("categoryId", "name slug");

  if(!product || !product.storeId || product.storeId.status != "active"){
    res.status(404).render("client/page/error404.pug", {
      pageTitle: "Không tìm thấy sản phẩm",
    });
    return;
  }

  const reviewList = await Review.find({ productId: product.id, status: "visible" })
    .populate("userId", "fullName")
    .sort({ createdAt: -1 })
    .limit(10);

  const relatedList = await Product.find({
    categoryId: product.categoryId,
    _id: { $ne: product.id },
    status: "active",
    deleted: false,
  })
    .populate("storeId", "name slug")
    .limit(4);

  const storeProductCount = await Product.countDocuments({ storeId: product.storeId.id, status: "active", deleted: false });

  res.render("client/page/product.pug", {
    pageTitle: product.name,
    product: product,
    store: product.storeId,
    reviewList: reviewList,
    relatedList: relatedList,
    storeProductCount: storeProductCount,
  })
}
