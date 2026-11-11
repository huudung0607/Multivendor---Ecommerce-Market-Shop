module.exports.vouchers = async(req, res) => {
  res.render("admin/page/vouchers.pug", {
    pageTitle: "Trang Vouchers",
  })
}