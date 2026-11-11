module.exports.reviews = async(req, res) => {
  res.render("admin/page/reviews.pug", {
    pageTitle: "Trang Đánh Giá",
  })
}