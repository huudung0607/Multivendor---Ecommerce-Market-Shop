module.exports.login = async(req, res) => {
  res.render("client/page/login.pug", {
    pageTitle: "Đăng nhập",
  })
}
