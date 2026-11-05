module.exports.account = async(req, res) => {
  res.render('client/page/account.pug', {
    pageTitle: "Tài Khoản",
  })
}

module.exports.logOut = async(req, res) =>{
  res.clearCookie("token");
  res.json({
    code: "success",
    message: "Đăng xuất thành công",
  })
}