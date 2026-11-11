module.exports.payouts = async(req, res) => {
  res.render("admin/page/payouts.pug", {
    pageTitle: "Trang Đối Soát và Rút Tiền",
  })
}