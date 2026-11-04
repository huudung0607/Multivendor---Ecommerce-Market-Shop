module.exports.sellerDashboard = async(req, res) => {
  res.render("client/page/seller-dashboard.pug", {
    pageTitle: "Kênh người bán",
  })
}
