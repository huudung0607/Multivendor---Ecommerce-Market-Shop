module.exports.orders = async(req, res) => {
  res.render("admin/page/orders.pug", {
    pageTitle: "Trang Đặt Hàng",
  })
}