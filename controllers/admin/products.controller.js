module.exports.products = async(req, res) => {
  res.render("admin/page/products.pug", {
    pageTitle: "Trang Sản Phẩm",
  })
}