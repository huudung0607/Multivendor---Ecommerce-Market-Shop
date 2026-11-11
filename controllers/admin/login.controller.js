module.exports.login = async(req, res) => {
  res.render("admin/page/login.pug", {
    pageTitle: "Đăng Nhập",
  })
}