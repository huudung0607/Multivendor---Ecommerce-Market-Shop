const Review = require("../../models/review.model");
const paginationHelper = require("../../helpers/pagination.helper");
const ratingHelper = require("../../helpers/rating.helper");

module.exports.reviews = async(req, res) => {
  const find = {};
  if(req.query.status) find.status = req.query.status;
  if(req.query.rating) find.rating = Number(req.query.rating);
  if(req.query.keyword){
    find.comment = new RegExp(req.query.keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  }

  const total = await Review.countDocuments(find);
  const pagination = paginationHelper(req.query, total);
  const reviewList = await Review.find(find)
    .populate("userId", "fullName")
    .populate("productId", "name")
    .sort({ createdAt: -1 })
    .skip(pagination.skip)
    .limit(pagination.limit);

  const count = {
    all: await Review.countDocuments({}),
    hidden: await Review.countDocuments({ status: "hidden" }),
  };

  res.render("admin/page/reviews.pug", {
    pageTitle: "Trang Đánh Giá",
    reviewList: reviewList,
    count: count,
    pagination: pagination,
    query: req.query,
  })
}

// Admin an / hien danh gia, diem sao duoc tinh lai
module.exports.toggleStatus = async(req, res) => {
  try{
    const review = await Review.findById(req.params.id);
    if(!review){
      res.json({ code: "error", message: "Không tìm thấy đánh giá" });
      return;
    }
    review.status = review.status == "visible" ? "hidden" : "visible";
    await review.save();
    await ratingHelper.updateRating(review.productId, review.storeId);

    res.json({ code: "success", message: "Cập nhật đánh giá thành công" });
  } catch(error){
    console.log(error);
    res.json({ code: "error", message: "Dữ liệu không hợp lệ" });
  }
}
