module.exports.checkout = async(req, res) => {
  res.render("client/page/checkout.pug", {
    pageTitle: "Thanh Toán",
  })
}