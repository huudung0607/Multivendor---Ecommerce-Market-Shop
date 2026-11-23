const Review = require("../models/review.model");
const Product = require("../models/product.model");
const Store = require("../models/store.model");

// Tinh lai diem trung binh cua san pham va gian hang tu cac danh gia dang hien thi
module.exports.updateRating = async(productId, storeId) => {
  const productStat = await Review.aggregate([
    { $match: { productId: productId, status: "visible" } },
    { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  await Product.updateOne({ _id: productId }, {
    ratingAvg: productStat.length ? Math.round(productStat[0].avg * 10) / 10 : 0,
    ratingCount: productStat.length ? productStat[0].count : 0,
  });

  if(storeId){
    const storeStat = await Review.aggregate([
      { $match: { storeId: storeId, status: "visible" } },
      { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);
    await Store.updateOne({ _id: storeId }, {
      "stats.ratingAvg": storeStat.length ? Math.round(storeStat[0].avg * 10) / 10 : 0,
      "stats.ratingCount": storeStat.length ? storeStat[0].count : 0,
    });
  }
}
