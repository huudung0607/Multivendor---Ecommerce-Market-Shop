module.exports.dashboard = async(req, res) => {
  res.render("admin/page/dashboard.pug", {
    pageTitle: "Trang Tổng Quan",
  })
}