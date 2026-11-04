module.exports.productsList = async(req, res) => {
  res.render("client/page/products-list.pug", {
    pageTitle: "Danh sách sản phẩm",
  })
}
