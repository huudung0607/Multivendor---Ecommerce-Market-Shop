module.exports.sellerApplications = async(req, res) => {
  res.render("admin/page/seller-applications.pug", {
    pageTitle: "Trang Người Bán",
  })
}