module.exports.sellerRegister = async(req, res) => {
  res.render("client/page/seller-register.pug", {
    pageTitle: "Đăng ký gian hàng",
  })
}
