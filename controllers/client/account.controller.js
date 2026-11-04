module.exports.account = async(req, res) => {
  res.render('client/page/account.pug', {
    pageTitle: "Tài Khoản",
  })
}