module.exports.banners = async(req, res) => {
  res.render("admin/page/banners.pug", {
    pageTitle: "Trang Banner",
  })
}