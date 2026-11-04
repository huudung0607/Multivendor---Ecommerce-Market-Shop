module.exports.cart = async(req, res) => {
  res.render("client/page/cart.pug", {
    pageTitle: "Giỏ Hàng",
  })
}