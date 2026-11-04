module.exports.product = async(req, res) => {
  res.render("client/page/product.pug", {
    pageTitle: "Chi tiết sản phẩm",
  })
}
